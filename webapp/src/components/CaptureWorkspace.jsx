import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Copy, Dices, Pin, Redo2, Undo2, UserRound } from 'lucide-react';
import DllPicProPanel from './DllPicProPanel';
import { PerformancePhoto } from '../features/visualAtlas/VisualAtlas.jsx';
import '../styles/sceneBuilder.css';
import '../styles/captureWorkspace.css';
import {
  CAPTURE_CROWDS, CAPTURE_KEYS, CAPTURE_LABELS, CAPTURE_ROLLS, CAPTURE_SHOT_KEYS, canRollCapture, captureChoices, captureFrameConflict, captureFramingId,
  captureMomentIndex, captureMoments, captureOption, capturePlanNote, captureScenePicture, captureSections, captureSentence, captureShot,
  endCaptureBurst, isCapturePinned, isCaptureSeated, pickCapture, rollCapture, showCaptureMoment, startCaptureBurst, toggleCapturePin,
} from '../features/page1/captureEditor.js';
import {
  CAPTURE_FRAMING_OPTIONS, CAPTURE_SUBJECT_SIZE_OPTIONS, captureCompositionSettings, normalizeCaptureProfile, resolveCapture,
} from '../lib/observationCaptureMode.js';
import { importCapturePerson, importedPersonLocks } from '../lib/observationCaptureImport.js';
import { buildWorkspaceSummary } from '../lib/page1WorkspaceSummary.js';
import { getCharacterCardOptions } from '../lib/characterCardLab.js';

const GROUPS = [['她是誰', ['person']], ['在哪裡', ['scene', 'lighting', 'crowd']], ['她在做什麼', ['action', 'discovery']], ['怎麼拍', ['shot']]];
const VIEWS = [['set', '設定'], ['out', 'Prompt'], ['gen', '生成']];
const HINTS = {
  scene: '卡片會先寫出要連帶更換的項目，沒寫就是只換場景。',
  shot: '一次設好位置、前景、鏡頭和質感。想微調，再打開「細調」。',
  crowd: '選了人潮，會取代場景原本寫好的路人。',
};

// A sketch of where she stands, how large she is and what is in the way. Never a preview of the result.
const CROPS = { full: [0, 99], cowboy: [0, 69], waist: [0, 44], chest: [0, 29] };
const ZOOM = { 'phone-wide': 1, 'human-scale-35mm': 1.12, 'short-telephoto-85mm': 1.55, 'long-telephoto-135mm': 2 };
function Diagram({ selected, framing, size, level }) {
  const crop = framing || 'waist', [top, height] = CROPS[crop];
  const sitting = crop === 'full' && isCaptureSeated(selected);
  const tall = size === 'environment' ? 34 : size === 'large' ? 76 : crop === 'full' ? 64 : 80;
  const tilt = selected.position === 'casual-phone-angle' ? ' rotate(-3deg) scale(1.08)' : '';
  const photo = captureScenePicture(selected.scene);
  return <span className="capture-diagram">
    <span className="capture-place" style={{ transform: `scale(${ZOOM[selected.lens] || 1})${tilt}` }}>
      <PerformancePhoto item={photo} variant={photo.atlasVariant} level={level} /></span>
    <svg className="capture-figure" viewBox={`0 ${top} ${sitting ? 46 : 40} ${sitting ? 89 : height}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true"
      style={{ bottom: crop === 'full' ? '5%' : 0, height: `${sitting ? tall * .86 : tall}%` }}>
      <ellipse cx="20" cy="9.6" rx="6.4" ry="7.8" /><path d="M13.7 9h12.6l.8 10h-14.2z" />
      {sitting ? <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="6" d="M20 16v8" /><path strokeWidth="13" d="M20 26l-1 21" /><path strokeWidth="10" d="M20 50h15" />
        <path strokeWidth="7.5" d="M36 51l1 32" /><path strokeWidth="5" d="M37 85h5" /><path strokeWidth="4.6" d="M22 26l6 14 8 2" /></g>
        : <path d="M17.4 15v4c-.6 1.6-5.4 2-7 3.8C8.9 24.5 8.5 28 8 33L6.4 47c-.3 2.6-.3 5 .8 5.2s1.7-1.4 2-3.2L12 34l1-3.5c.6 5 .9 8.5.4 11.5-.9 4-1.7 8-1.5 13L14 76l.3 19-1.3 3h5.7L19.5 76 20 58l.5 18 .8 22H27l-1.3-3L26 76l2.1-21c.2-5-.6-9-1.5-13-.5-3-.2-6.5.4-11.5L28 34l2.8 15c.3 1.8.9 3.4 2 3.2s1.1-2.6.8-5.2L32 33c-.5-5-.9-8.5-2.4-10.2-1.6-1.8-6.4-2.2-7-3.8v-4z" />}
    </svg>
    <span className="capture-front" data-front={selected.foreground} />
    {(selected.foreground === 'glass-reflection' || selected.texture === 'reflection-interference') && <span className="capture-glass" />}
    {['compact-camera-grain', 'focus-imperfection'].includes(selected.texture) && <span className="capture-grain" />}
  </span>;
}

export default function CaptureWorkspace({
  locks, controls, result, error, prompt, update, undo, redo, notify, copyText, copyMoments, save, openSection, leave,
  output, history, extras, more, generation,
}) {
  const framingId = prompt?.selection?.framingId || locks.framingId;
  const inherited = useMemo(() => controls.find(control => control.key === 'framingId')?.options.find(option => option.id === framingId)?.zh || '', [controls, framingId]);
  const { profile, composition, extra } = useMemo(() => {
    // Old data can hold pins that no longer fit together; any choice then starts from a working set.
    const current = result.error ? resolveCapture({ ...result.profile, fixed: {} }).profile : result.profile;
    const settings = captureCompositionSettings(current);
    return { profile: current, composition: settings, extra: { framing: captureFramingId(settings, inherited), crowd: current.crowd || '' } };
  }, [result, inherited]);
  const [field, setField] = useState('scene');
  const [fine, setFine] = useState(false);
  const [view, setView] = useState('set');
  const [note, setNote] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const [resultRegion, setResultRegion] = useState(null);
  const gallery = useRef(null);
  const tiles = useRef(null);
  const scrolls = useRef({});

  const { selected } = profile;
  const { framing, crowd } = extra;
  const inheritedZh = CAPTURE_FRAMING_OPTIONS.find(option => option.id && option.id === captureFramingId({ framing: '' }, inherited))?.zh;
  const clash = captureFrameConflict(selected, extra);
  const moments = captureMoments(profile);
  const index = captureMomentIndex(profile);
  const fineOpen = fine || CAPTURE_SHOT_KEYS.includes(field);

  const cards = useMemo(() => getCharacterCardOptions(controls), [controls]);
  const imported = profile.personSource === 'full-body' && profile.importedPerson;
  const card = !imported && cards.find(option => option.id === locks.characterProfileId);
  const source = profile.importedPerson || profile.availablePerson;
  const person = useMemo(() => (source ? buildWorkspaceSummary(importedPersonLocks(source), controls) : null), [source, controls]);
  const personName = imported ? '工作台的人物' : card?.label || '還沒有選人物';

  function commit(patch, { message = '', fresh = false, why = '改了設定' } = {}) {
    update(patch, { why, fresh });
    setNote(message);
    setShowResult(false);
  }
  function apply(outcome, options) {
    if (outcome.error) notify(outcome.error);
    else commit({ observationCapture: outcome.profile }, { ...options, message: outcome.note });
  }
  const step = direction => { direction(); setNote(''); setShowResult(false); };
  const setCapture = (changes, options) => commit({ observationCapture: normalizeCaptureProfile({ ...profile, ...changes }) }, options);
  const setComposition = changes => setCapture({ grokImagineFraming: '', grokImagineSubjectSize: '',
    framing: composition.framing, subjectSize: composition.subjectSize, ...changes });
  const roll = ({ id, label }) => apply(rollCapture(profile, id, { extra }), { fresh: true, why: label });
  const setBurst = on => apply(on ? startCaptureBurst(profile, { extra }) : { profile: endCaptureBurst(profile), note: '' }, { why: on ? '連拍 3 個瞬間' : '改回一張' });

  function openField(key) {
    setField(key);
    delete scrolls.current[key];
    if (window.matchMedia('(max-width: 959px)').matches) requestAnimationFrame(() => gallery.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }
  useLayoutEffect(() => {
    const list = tiles.current, chosen = list.querySelector('[aria-pressed=true]');
    list.scrollTop = scrolls.current[field] ?? (chosen ? chosen.offsetTop - list.offsetTop - 30 : 0);
  }, [field]);

  const nameOf = key => key === 'person' ? personName : key === 'shot' ? captureShot(selected)?.zh || '自己調整的組合'
    : key === 'crowd' ? captureOption('crowd', crowd)?.zh || '照場景原本的描述' : captureOption(key, selected[key]).zh;
  const personPicture = card?.primaryReferenceImage
    ? <span className="va-photo"><img src={import.meta.env.BASE_URL + card.primaryReferenceImage} alt="" /></span>
    : <span className="va-photo"><UserRound size={18} aria-hidden="true" /></span>;
  const row = key => {
    const canPin = !['person', 'crowd'].includes(key), pinned = canPin && isCapturePinned(profile, key), photo = key === 'scene' && captureScenePicture(selected.scene);
    return <div key={key} className="scene-item" data-current={field === key || undefined}>
      <button type="button" className="scene-go" title={nameOf(key)} onClick={() => openField(key)}>
        {key === 'person' && personPicture}
        {photo && <PerformancePhoto item={photo} variant={photo.atlasVariant} />}
        <span><b>{nameOf(key)}</b><small>{CAPTURE_LABELS[key]}</small></span>
      </button>
      {canPin && <button type="button" className="scene-icon scene-pin" aria-pressed={pinned} title="固定後，抽選和換場景都不會動到它"
        aria-label={(pinned ? '放開' : '固定') + CAPTURE_LABELS[key]} onClick={() => update({ observationCapture: toggleCapturePin(profile, key) }, { why: '改了設定' })}><Pin size={15} /></button>}
    </div>;
  };
  const rolls = CAPTURE_ROLLS.map(item => <button type="button" key={item.id} disabled={!canRollCapture(profile, item)} onClick={() => roll(item)}>
    <Dices size={16} />{item.label}</button>);

  const choices = useMemo(() => (['person', 'crowd'].includes(field) ? [] : captureChoices(profile, field, extra)), [profile, field, extra]);
  const pickedId = field === 'shot' ? captureShot(selected)?.id : selected[field];
  const tile = ({ option, plan }) => {
    const cost = capturePlanNote(plan), photo = field === 'scene' && captureScenePicture(option.id);
    return <button type="button" key={option.id} className="scene-tile" aria-pressed={pickedId === option.id} disabled={!plan}
      onClick={() => apply(pickCapture(profile, field === 'shot' ? option.set : { [field]: option.id }, option.zh, { extra }))}>
      {photo && <PerformancePhoto item={photo} variant={photo.atlasVariant} />}
      {field === 'shot' && <Diagram selected={{ ...(plan?.selected || selected), ...option.set }} framing={framing} size={composition.subjectSize} />}
      <span>{option.zh}{option.note && <small>{option.note}</small>}{cost && <small className="capture-cost">{cost}</small>}</span>
    </button>;
  };
  const count = field === 'person' ? cards.length + 1 : field === 'crowd' ? CAPTURE_CROWDS.length + 1 : choices.length;

  const sentence = captureSentence(profile);
  return <section className="scene-shell capture-shell" data-view={view}>
    <aside className="scene-rail" aria-label="這一刻">
      <div className="scene-head">
        <h2>這一刻</h2>
        <button type="button" className="scene-icon" aria-label="復原" title="復原" disabled={!undo} onClick={() => step(undo)}><Undo2 size={17} /></button>
        <button type="button" className="scene-icon" aria-label="重做" title="重做" disabled={!redo} onClick={() => step(redo)}><Redo2 size={17} /></button>
      </div>
      <div className="capture-groups">{GROUPS.map(([title, keys]) => <div key={title} className="capture-group">
        <span className="scene-muted">{title}</span>
        {keys.map(row)}
        {keys[0] === 'person' && (imported
          ? <button type="button" className="scene-link" onClick={leave}>回一般拍攝調整人物與穿搭</button>
          : <button type="button" className="scene-link" onClick={() => openSection('wardrobe')}>調整穿搭 ↗</button>)}
        {keys[0] === 'shot' && <button type="button" className="scene-link" aria-expanded={fineOpen}
          onClick={() => { setFine(!fineOpen); if (fineOpen && CAPTURE_SHOT_KEYS.includes(field)) openField('shot'); }}>{fineOpen ? '收起細調' : '細調位置、前景、鏡頭、質感'}</button>}
        {keys[0] === 'shot' && fineOpen && CAPTURE_SHOT_KEYS.map(row)}
      </div>)}
      <details className="capture-more"><summary>其他設定</summary>
        {!imported && <button type="button" className="scene-link" onClick={() => openSection('character')}>A 人物外觀 ↗</button>}
        <button type="button" className="scene-link" onClick={() => openSection('photography')}>E 攝影成像（比例） ↗</button>
        <button type="button" className="scene-link" onClick={() => openSection('midjourney')}>F Midjourney ↗</button>
        <button type="button" className="scene-link" disabled={!CAPTURE_KEYS.some(key => profile.fixed[key])} onClick={() => setCapture({ fixed: {} })}>放開所有圖釘</button>
        {more}
      </details></div>
      <div className="scene-random capture-rolls"><span className="scene-muted">抽選（固定的不會換）</span>{rolls}</div>
    </aside>

    <section className="scene-center" aria-label="畫面與 Prompt">
      <div className="scene-scroll">
        <div className="scene-picture">
          <div className="scene-frame" data-result={showResult || undefined}>
            <Diagram selected={selected} framing={framing} size={composition.subjectSize} level="preview" />
            <span className="capture-frame-note">站位與遮擋示意，不是出圖結果</span>
            <div className="scene-result" ref={setResultRegion} hidden={!showResult} />
            {(resultCount > 0 || showResult) && <div className="scene-frame-tabs" role="group" aria-label="切換圖片">
              <button type="button" aria-pressed={!showResult} onClick={() => setShowResult(false)}>示意圖</button>
              <button type="button" aria-pressed={showResult} onClick={() => setShowResult(true)}>生成結果</button>
            </div>}
          </div>
          {error && <div className="capture-error" role="alert">{error}
            {result.error && <button type="button" onClick={() => setCapture({})}>改用可以搭配的組合</button>}
            {!result.error && !card && !imported && <button type="button" onClick={() => openField('person')}>選人物</button>}
          </div>}
          {note && <div className="capture-did" role="status"><span>{note}。</span><button type="button" disabled={!undo} onClick={() => step(undo)}>復原</button></div>}
          {clash && <p className="scene-warning" role="status"><span>{clash}，請換景別或觀察位置。</span></p>}
          <p className="capture-sentence"><b>{sentence.scene}</b>{sentence.place}<b>{sentence.action}</b>{sentence.rest}</p>
          <div className="capture-framing">
            <div className="scene-seg" role="group" aria-label="景別">{CAPTURE_FRAMING_OPTIONS.map(option => {
              const reason = captureFrameConflict(selected, { framing: captureFramingId({ framing: option.id }, inherited) });
              return <button type="button" key={option.id} aria-pressed={composition.framing === option.id} disabled={Boolean(reason)}
                title={reason || (option.id ? undefined : `E 區目前：${inherited || '未指定'}`)} onClick={() => setComposition({ framing: option.id })}>{option.zh}{!option.id && inheritedZh && `・${inheritedZh}`}</button>;
            })}</div>
            <div className="scene-seg" role="group" aria-label="人物大小">{CAPTURE_SUBJECT_SIZE_OPTIONS.map(option => <button type="button" key={option.id}
              aria-pressed={composition.subjectSize === option.id} onClick={() => setComposition({ subjectSize: option.id })}>{option.zh}</button>)}</div>
          </div>
          {composition.grokOnly && <div className="capture-did"><span>舊設定的景別與大小只套用在 Grok Imagine。</span><button type="button" onClick={() => setComposition({})}>套用到五個主輸出</button></div>}
        </div>
        <div className="scene-views scene-seg" role="group" aria-label="切換內容">
          {VIEWS.map(([id, label]) => <button type="button" key={id} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
        </div>
        <div className="scene-output">
          <div className="capture-burst" role="group" aria-label="連拍">
            {moments.length ? <>
              {moments.map((moment, at) => <button type="button" key={moment.selected.action} aria-pressed={at === index}
                onClick={() => { update({ observationCapture: showCaptureMoment(profile, at) }, { look: true }); setNote(''); }}>{at + 1}. {captureOption('action', moment.selected.action).zh}</button>)}
              <button type="button" className="scene-link" onClick={() => setBurst(false)}>改回一張</button>
              <p className="scene-muted">三張的人物、場景、光線和拍法都相同，只換動作。點其中一張可以單獨改。</p>
            </> : <>
              <button type="button" disabled={Boolean(error)} onClick={() => setBurst(true)}>連拍 3 個瞬間</button>
              <p className="scene-muted">同一個人、同一個地方，接著產生三個不同動作的 Prompt。</p>
            </>}
          </div>
          <div className="scene-actions">
            <button type="button" disabled={!prompt} onClick={copyText}><Copy size={15} />複製</button>
            {moments.length > 0 && <button type="button" onClick={copyMoments}><Copy size={15} />三張一起複製</button>}
            <button type="button" disabled={!prompt} onClick={save}>加入最愛{moments.length > 0 && '（這一張）'}</button>
          </div>
          {output}
          {history}
          {extras}
        </div>
      </div>
      <div className="scene-generate">
        <DllPicProPanel brief handoff {...generation} resultRegion={resultRegion} onGenerate={() => setShowResult(true)} onResultCount={setResultCount} />
      </div>
    </section>

    <section className="scene-gallery" ref={gallery} aria-label={`${CAPTURE_LABELS[field]}圖庫`}>
      <div className="scene-head"><h2>{CAPTURE_LABELS[field]}</h2><span className="scene-muted">{count} 款</span></div>
      {HINTS[field] && <p className="scene-muted">{HINTS[field]}</p>}
      <div className="scene-tiles" ref={tiles} data-text={!['person', 'scene', 'shot'].includes(field) || undefined} data-field={field}
        onScroll={event => { scrolls.current[field] = event.currentTarget.scrollTop; }}>
        {field === 'person' && <>
          <button type="button" className="scene-tile capture-current" aria-pressed={Boolean(imported)} disabled={!source}
            onClick={() => commit({ observationCapture: importCapturePerson(profile) })}>
            <span>工作台的人物{person ? <>
              <small>{person.character.summary || '一般單人'}</small><small>{person.wardrobe.summary || '未指定穿搭'}</small>
            </> : <small>先回一般拍攝產生一位單人，再進來就會帶入</small>}</span>
          </button>
          {cards.map(option => <button type="button" key={option.id} className="scene-tile" aria-pressed={card?.id === option.id}
            onClick={() => commit({ characterProfileId: option.id, observationCapture: { ...profile, personSource: 'card' } })}>
            <span className="va-photo"><img src={import.meta.env.BASE_URL + option.primaryReferenceImage} alt="" loading="lazy" decoding="async" /></span>
            <span>{option.label}</span></button>)}
        </>}
        {field === 'crowd' && [{ id: '', zh: '照場景原本的描述', en: '' }, ...CAPTURE_CROWDS].map(option => {
          const reason = captureFrameConflict(selected, { crowd: option.id });
          return <button type="button" key={option.id} className="scene-tile" aria-pressed={crowd === option.id} disabled={Boolean(reason)} onClick={() => setCapture({ crowd: option.id })}>
            <span>{option.zh}{option.en && <small lang="en">{option.withPerson || option.en}</small>}{reason && <small className="scene-conflict">目前的前景是路人經過</small>}</span></button>;
        })}
        {field === 'scene' ? choices.map(tile) : captureSections(choices).map(section => <div key={section.title} className="capture-section">
          <h3>{section.title}（{section.entries.length}）</h3>{section.entries.map(tile)}</div>)}
      </div>
    </section>
    <div className="capture-dock" role="group" aria-label="抽選">{rolls}</div>
  </section>;
}
