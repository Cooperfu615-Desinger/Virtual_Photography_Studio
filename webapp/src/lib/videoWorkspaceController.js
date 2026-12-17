import { validateVideoReference } from '../../../functions/shared/videoReference.mjs';
import { supportsVideoReference, referenceBase64 } from './videoReference.js';
import { changeVideoModel, defaultVideoDraft, getVideoSession, prepareVideoPng, videoIsTerminal, videoMessage, videoSourceRatio, VIDEO_MODELS } from './comfyVideoClient.js';
import { videoStorage } from './videoWorkspaceStorage.js';

const initial = () => ({ uid: null, ready: false, open: false, source: null, sources: {}, referenceVideo: null, draft: defaultVideoDraft(), results: [],
  pending: null, incomingGuest: null, busy: false, status: '', error: '', notice: '', tab: 'source', selected: null });

function hasVideoDraft(snapshot) {
  const defaults = defaultVideoDraft();
  return Boolean(snapshot?.source || snapshot?.referenceVideo ||
    Object.entries(snapshot?.draft || {}).some(([key, value]) => value !== defaults[key]));
}

function interruptedMarker(uid, results) {
  const record = results?.findLast(item => item.requestId && ['submitting', 'queued', 'running', 'canceling', 'uncertain'].includes(item.status));
  if (!record) return null;
  return { uid, requestId: record.requestId, sourceId: record.sourceId, createdAt: record.createdAt };
}

export function createVideoController({ storage = videoStorage, session = getVideoSession, prepare = prepareVideoPng,
  locks = globalThis.navigator?.locks, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), maxPolls = 360,
  encodeReference = referenceBase64, uuid = () => crypto.randomUUID() } = {}) {
  let state = initial(); let epoch = 0; let saving = Promise.resolve();
  const listeners = new Set();
  const emit = patch => { state = { ...state, ...patch }; listeners.forEach(fn => fn()); };
  const saved = () => ({ source: state.source, sources: state.sources, referenceVideo: state.referenceVideo, draft: state.draft, results: state.results, selected: state.selected });
  const persist = () => {
    if (!state.uid || !state.ready) return Promise.resolve();
    const uid = state.uid; const snapshot = saved();
    saving = saving.catch(() => {}).then(() => storage.save(uid, snapshot));
    return saving;
  };
  const saveDraft = () => { const stamp = epoch; void persist().catch(error => { if (stamp === epoch) emit({ error: videoMessage(error) }); }); };
  function importGuest(guest, sources) {
    let source = guest.source;
    if (source && Object.hasOwn(sources, source.id)) source = { ...source, id: uuid() };
    const draft = { ...guest.draft };
    if (guest.tail && draft.endFrame) {
      const id = uuid();
      sources = { ...sources, [id]: { ...guest.tail, id } };
      draft.endFrame = { ...draft.endFrame, id };
    }
    return { source, sources: source ? { ...sources, [source.id]: source } : sources, referenceVideo: guest.referenceVideo,
      draft, selected: null, tab: 'source', status: '', incomingGuest: null };
  }
  const check = stamp => { if (stamp !== epoch) throw new Error('登入帳號已變更，已停止查詢'); };
  const updateRecord = (marker, patch) => {
    const previous = state.results.find(item => item.requestId === marker.requestId);
    const record = { requestId: marker.requestId, sourceId: marker.sourceId, createdAt: marker.createdAt,
      draft: { ...state.draft }, ...previous, ...patch };
    emit({ results: [...state.results.filter(item => item.requestId !== marker.requestId), record] });
  };
  async function locked(work) {
    if (!locks) throw new Error('此瀏覽器不支援安全任務鎖，請改用支援 Web Locks 的瀏覽器');
    return locks.request('dll_video_generation_v1', { ifAvailable: true }, lock => {
      if (!lock) throw new Error('另一個頁面正在處理影片作業，請稍後再試');
      return work();
    });
  }
  async function track(current, marker, stamp, firstJob) {
    let job = firstJob || await current.call({ action: 'status', requestId: marker.requestId });
    let last;
    for (let attempt = 0; attempt <= maxPolls; attempt += 1) {
      check(stamp);
      if (job.requestId && job.requestId !== marker.requestId) throw new Error('影片作業識別碼不符，請重新查詢');
      const changed = !last || last.status !== job.status || last.queuePosition !== job.queuePosition;
      if (changed) {
        emit({ status: job.status });
        updateRecord(marker, job);
        last = { status: job.status, queuePosition: job.queuePosition };
      }
      if (videoIsTerminal(job.status)) {
        if (job.status === 'succeeded' && (!job.video?.src || job.video.mimeType !== 'video/mp4')) throw new Error('影片尚未取得，請重新查詢；不會重新生成');
        emit({ selected: marker.requestId, tab: 'video' });
        await persist(); check(stamp);
        const active = storage.pending(current.uid);
        if (active && active.requestId !== marker.requestId) throw new Error('待查詢影片已變更，請重新載入');
        if (active) storage.setPending(current.uid, null);
        emit({ pending: null, error: job.status === 'succeeded' ? '' : (job.error || '影片未完成，設定已保留，可調整後再生成') });
        return;
      }
      if (changed) { await persist(); check(stamp); }
      if (job.status === 'uncertain') throw new Error('提交結果尚未確認，請稍後重新查詢或至 Comfy Cloud 確認；不會自動重送');
      if (attempt === maxPolls) throw new Error('等待較久，可稍後重新查詢；雲端作業不會因此取消');
      await sleep(5000); check(stamp);
      job = await current.call({ action: 'status', requestId: marker.requestId });
    }
  }
  async function run(resume) {
    if (state.busy || !state.ready) return;
    if (!resume && state.incomingGuest) {
      emit({ notice: '請先選擇保留目前設定或帶入訪客設定。' });
      return;
    }
    const stamp = epoch;
    let preparedMarker;
    emit({ busy: true, error: '', notice: '' });
    try {
      await locked(async () => {
        const current = await session(); check(stamp);
        if (current.uid !== state.uid) throw new Error('登入帳號已變更');
        const pending = storage.pending(current.uid) || state.pending;
        if (pending) { emit({ pending }); return track(current, pending, stamp); }
        if (resume) throw new Error('沒有待查詢影片');
        if (!state.source?.src || state.source.summaryOnly) throw new Error('請先選擇生成圖片');
        if (!state.draft.motion.trim()) throw new Error('請填寫動作描述');
        const draft = { ...state.draft }; const source = { ...state.source };
        const model = VIDEO_MODELS[draft.modelKey];
        if (!model || !model.resolutions.includes(draft.resolution) || !Number.isInteger(draft.duration)
          || draft.duration < model.minDuration || draft.duration > model.maxDuration
          || (model.lora ? !model.lora.strengths.includes(draft.loraStrength) : draft.loraStrength !== undefined)
          || (model.modes && !model.modes.includes(draft.mode))
          || (model.ratios && !model.referenceImage && !model.ratios.includes(draft.ratio))) throw new Error('請核對影片設定');
        let tail = null;
        if (draft.endFrame) {
          tail = state.sources[draft.endFrame.id];
          if (!model.endFrame || !tail) throw new Error('請重新選擇尾圖或移除尾圖');
          if (tail.summaryOnly) { tail = await storage.readSource(state.uid, tail); check(stamp); }
          if (!tail.src || tail.id !== draft.endFrame.id) throw new Error('尾圖無法取得');
        }
        const reference = draft.referenceVideo;
        const referenceFile = state.referenceVideo;
        if (reference && (!supportsVideoReference(draft.modelKey) || referenceFile?.id !== reference.id || !referenceFile.blob))
          throw new Error('此設定需要參考影片，請重新上傳或移除參考影片後再生成');
        if (reference) validateVideoReference(reference, draft.modelKey);
        emit({ status: 'preparing' });
        const png = await prepare(source.src); check(stamp);
        if (VIDEO_MODELS[draft.modelKey]?.referenceImage && (png.width < 300 || png.height < 300)) throw new Error('Seedance 來源圖片需至少 300×300');
        const sourceId = source.id;
        const durableSource = { ...source, ...png };
        emit({ source: durableSource, sources: { ...state.sources, [sourceId]: durableSource } });
        if (VIDEO_MODELS[draft.modelKey]?.referenceImage) draft.ratio = videoSourceRatio(png);
        await persist(); check(stamp);
        // A new upload identity permits recovery from an unconfirmed upload;
        // this never retries a paid video submission.
        const upload = await current.call({ action: 'prepare', sourceId: uuid(), src: png.src }); check(stamp);
        let endFrameId;
        if (tail) {
          const last = await current.call({ action: 'prepare', sourceId: uuid(), src: tail.src }); check(stamp);
          endFrameId = last.sourceId;
          if (!endFrameId) throw new Error('尾圖上傳未確認，未送出生成任務');
        }
        let referenceVideoId;
        if (reference) {
          const base64 = await encodeReference(referenceFile.blob); check(stamp);
          const uploaded = await current.call({ action: 'prepareReference', modelKey: draft.modelKey, sourceId: uuid(), base64 }); check(stamp);
          referenceVideoId = uploaded.sourceId;
          if (!referenceVideoId) throw new Error('參考影片上傳未確認，未送出生成任務');
        }
        const marker = { requestId: uuid(), uid: current.uid, sourceId, createdAt: Date.now() };
        preparedMarker = marker;
        updateRecord(marker, { draft, status: 'submitting', meta: { ...draft, width: png.width, height: png.height } });
        // Persist the immutable settings before writing the tiny recovery marker or submitting.
        await persist(); check(stamp);
        storage.setPending(current.uid, marker);
        emit({ pending: marker, status: 'submitting', selected: marker.requestId, tab: 'video' });
        const job = await current.call({ action: 'submit', ...draft, ...(endFrameId ? { endFrameId } : {}), ...(referenceVideoId ? { referenceVideoId } : {}), sourceId: upload.sourceId, requestId: marker.requestId });
        check(stamp);
        await track(current, marker, stamp, job);
      });
    } catch (error) {
      if (stamp === epoch) {
        emit({ error: videoMessage(error) });
        if (state.pending) {
          updateRecord(state.pending, { status: 'uncertain' });
          await persist().catch(() => {});
        } else if (preparedMarker) {
          updateRecord(preparedMarker, { status: 'rejected', error: '本機追蹤資料未保存，未送出生成任務' });
          await persist().catch(() => {});
        }
      }
    }
    finally { if (stamp === epoch) emit({ busy: false }); }
  }
  return {
    subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); }, getSnapshot: () => state,
    async setUser(uid) {
      const stamp = ++epoch;
      const guest = !state.uid && hasVideoDraft(state)
        ? { source: state.source, referenceVideo: state.referenceVideo, draft: state.draft, tail: state.sources[state.draft.endFrame?.id] }
        : state.uid === uid ? state.incomingGuest : null;
      const opened = !state.uid && state.open;
      emit({ ...initial(), ...(guest && !uid ? importGuest(guest, {}) : {}), uid, open: opened, incomingGuest: uid ? guest : null });
      if (!uid) { emit({ ready: true }); return; }
      try {
        await saving.catch(() => {}); check(stamp);
        const data = await storage.load(uid); check(stamp);
        // An interrupted submit can outlive the localStorage marker. Query the
        // original ID only; never retry the paid request or prepare new media.
        const pending = storage.pending(uid) || interruptedMarker(uid, data?.results);
        const sources = { ...(data?.sources || {}) };
        if (data?.source?.id) sources[data.source.id] = data.source;
        const results = (data?.results || []).map(item => ({ ...item, status: item.status || (item.video ? 'succeeded' : 'uncertain') }));
        // Never write the incoming guest draft into an existing account draft
        // until the user explicitly chooses it. The prompt stays in memory.
        const takeGuest = guest && !pending && !hasVideoDraft(data);
        emit({ ...(data || {}), results, sources, ...(takeGuest ? importGuest(guest, sources) : {}), uid, pending, ready: true });
        if (pending) await run(true);
      } catch (error) { if (stamp === epoch) emit({ ready: false, error: videoMessage(error) }); }
    },
    resolveGuest(replace) {
      if (!state.ready || !state.uid || !state.incomingGuest || state.busy || state.pending) return;
      if (replace !== true) {
        emit({ incomingGuest: null, notice: '已保留目前設定。' });
        return;
      }
      emit({ ...importGuest(state.incomingGuest, state.sources), notice: '已帶入訪客設定，確認後再生成。', error: '' });
      saveDraft();
    },
    open(image) {
      if (state.busy || state.pending) { emit({ open: true, notice: '請先完成或查詢目前影片作業，再切換來源圖片' }); return; }
      if (image && image.src !== state.source?.originalSrc && image.src !== state.source?.src) {
        const source = { ...image, id: uuid(), originalSrc: image.src };
        emit({ source, sources: { ...state.sources, [source.id]: source }, selected: null, tab: 'source', status: '', error: '' });
      }
      emit({ open: true }); saveDraft();
    },
    close() { emit({ open: false }); saveDraft(); },
    draft(patch) {
      if (state.busy || state.pending) return;
      const next = patch.modelKey ? changeVideoModel(state.draft, patch.modelKey) : { ...state.draft, ...patch };
      if (patch.modelKey) {
        const lora = VIDEO_MODELS[next.modelKey].lora;
        if (lora) next.loraStrength = lora.defaultStrength;
        else delete next.loraStrength;
      }
      const clearReference = patch.modelKey && !supportsVideoReference(patch.modelKey);
      if (clearReference) delete next.referenceVideo;
      emit({ ...(clearReference ? { referenceVideo: null } : {}), draft: next, notice: patch.modelKey && next.resolution !== state.draft.resolution ? `已改為此模型支援的 ${next.resolution}` : '' }); saveDraft();
    },
    endFrame(file) {
      if (state.busy || state.pending || !VIDEO_MODELS[state.draft.modelKey]?.endFrame) return;
      const draft = { ...state.draft };
      const sources = { ...state.sources };
      if (file) {
        const id = uuid();
        sources[id] = { ...file, id };
        draft.endFrame = { id, name: file.name };
      } else delete draft.endFrame;
      emit({ draft, sources, error: '' }); saveDraft();
    },
    reference(file) {
      if (state.busy || state.pending || !supportsVideoReference(state.draft.modelKey)) return;
      const draft = { ...state.draft };
      const referenceVideo = file ? { ...file, id: uuid() } : null;
      if (referenceVideo) {
        const { id, name, duration, width, height, size } = referenceVideo;
        draft.referenceVideo = { id, name, duration, width, height, size };
      } else delete draft.referenceVideo;
      emit({ referenceVideo, draft, error: '', notice: '' }); saveDraft();
    },
    tab: tab => emit({ tab }),
    select: requestId => { emit({ selected: requestId, tab: 'video' }); saveDraft(); },
    async reuse(requestId, sameImageOnly = false) {
      if (state.busy || state.pending) return;
      const item = state.results.find(result => result.requestId === requestId);
      let source = state.sources[item?.sourceId];
      if (!source) { emit({ error: '此紀錄的來源圖片已無法取得，請重新上傳圖片' }); return; }
      if (source.summaryOnly) {
        const stamp = epoch;
        const { selected, source: previous, draft } = state;
        try {
          source = await storage.readSource(state.uid, source);
          if (stamp !== epoch || selected !== state.selected || previous !== state.source || draft !== state.draft || state.busy || state.pending) return;
        } catch (error) {
          if (stamp === epoch) emit({ error: videoMessage(error) });
          return;
        }
      }
      emit({ source, sources: { ...state.sources, [source.id]: source },
        draft: sameImageOnly ? state.draft : { ...defaultVideoDraft(), ...item.draft }, tab: 'source',
        notice: '已帶入設定，確認後按「生成影片」才會送出新任務', error: '' }); saveDraft();
    },
    generate: () => run(false), resume: () => run(true),
    async refreshResult(requestId) {
      const stamp = epoch;
      try {
        const current = await session(); check(stamp);
        if (current.uid !== state.uid) throw new Error('登入帳號已變更');
        const result = await current.call({ action: 'status', requestId }); check(stamp);
        if (result.status !== 'succeeded' || !result.video?.src) throw new Error(result.error || '影片暫時無法取得');
        emit({ results: state.results.map(item => item.requestId === requestId ? { ...item, ...result } : item), error: '' });
        await persist();
      } catch (error) { if (stamp === epoch) emit({ error: videoMessage(error) }); }
    },
  };
}
