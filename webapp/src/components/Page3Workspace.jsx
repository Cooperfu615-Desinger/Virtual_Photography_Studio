import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Copy, Dices, Pin, Redo2, Undo2, X } from 'lucide-react';
import DllPicProPanel from './DllPicProPanel';
import StudioDialog from './StudioDialog.jsx';
import { PerformancePhoto, SourceZoom, StyleCaption } from '../features/visualAtlas/VisualAtlas.jsx';
import { locationPreview } from '../features/visualAtlas/catalog.js';
import '../styles/sceneBuilder.css';
import '../styles/scenePage.css';
import { sceneHandoff } from './modelNavigation.js';
import { PAGE3_PERSON_OPTIONS } from '../lib/page3Person.js';
import { buildPage1WorldSceneArchitecture, getPage3PausedReason, resolvePage3ScenePerson } from '../lib/page3WorldScene.js';
import {
  EMPTY_SCENE_HISTORY, SCENE_GROUPS, SCENE_LABELS, SCENE_MODES, SCENE_PERSON_KEYS, SCENE_PLACES, canRandomizeLocation, chosenSceneKeys,
  clearScene, normalizeSceneProfile, rerollBystanders, sceneBystanders, randomizeLocation, randomizeMoment, randomizeShot, recordScene, sceneCarryOver, sceneChoice,
  sceneConflict, sceneOptions, sceneWarnings, setSceneChoice, setScenePerson, stepScene, toggleScenePin,
} from '../features/page3/sceneEditor.js';

const COUNTRIES = [...new Set(SCENE_PLACES.map(place => place.group))];
const PERSON_NOTES = {
  default: ['預設人物', '20 歲成年日本女性'],
  'prompt-workbench': ['Prompt 工作台的人物', '帶入目前單人預覽的人物與穿搭'],
  'character-lab': ['角色建模的人物', '直接選一張角色卡'],
  none: ['不放人物', '只拍場景'],
};
const cardPicture = card => card.primaryReferenceImage && `${import.meta.env.BASE_URL}${card.primaryReferenceImage}`;
const PEOPLE = PAGE3_PERSON_OPTIONS.filter(option => PERSON_NOTES[option.id])
  .map(({ id }) => ({ id, zh: PERSON_NOTES[id][0], note: PERSON_NOTES[id][1] }));
const VIEWS = [['set', '選場景'], ['out', 'Prompt'], ['gen', '生成']];
const PICTURED = ['location', 'photographerStyle'];
// 左欄欄位固定位置，用短名稱才放得下。圖庫標題仍用完整名稱。
const SHORT_LABELS = {
  position: '位置', sceneFocus: '取景', focalViewpoint: '焦段', ambientLight: '光線', cameraSystem: '相機', shootingMethod: '手法',
  imagingStyle: '風格', photographerStyle: '攝影師', personAction: '動作', personGaze: '視線', personDistance: '遠近', crowdPosition: '路人',
};
const shortLabel = key => SHORT_LABELS[key] || SCENE_LABELS[key];
// 場景模式不列在左欄，改由參考圖下方的按鈕處理。
const RAIL_GROUPS = SCENE_GROUPS.map(group => ({ ...group, keys: group.keys.filter(key => key !== 'sceneMode') }));
const MODE_CHOICES = [{ id: '', label: '不指定' }, ...SCENE_MODES];
const narrowScreen = () => window.matchMedia('(max-width: 959px)').matches;

// 換工作區再回來時，復原紀錄與圖釘還在；重新整理後清空。
const session = { history: EMPTY_SCENE_HISTORY, pins: [] };

function ScenePhoto({ field, item, mode, level }) {
  const variant = field === 'location' && !item.special ? mode || 'street-only' : undefined;
  return <PerformancePhoto item={item} variant={variant} level={level} />;
}

export default function Page3Workspace({
  profile: stored,
  setProfile,
  summary,
  anchor,
  prompt,
  cinematicPrompt,
  worldPrompt,
  onCopyText,
  onSaveCard,
  onReadPerson,
  characterCards = [],
  onApplyToWorkbench,
  onNotify,
  workbenchLocks,
  workbenchControls,
}) {
  const profile = useMemo(() => normalizeSceneProfile(stored), [stored]);
  const [pins, setPins] = useState(() => session.pins.filter(key => sceneChoice(profile, key)));
  const [history, setHistory] = useState(session.history);
  const [field, setField] = useState('location');
  const [country, setCountry] = useState('');
  const [output, setOutput] = useState(0);
  const [view, setView] = useState('set');
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [resultRegion, setResultRegion] = useState(null);
  // 手機畫面矮，分組預設收合。
  const [folded, setFolded] = useState(() => (narrowScreen() ? [...RAIL_GROUPS.map(group => group.label), '人物'] : []));
  const [copied, setCopied] = useState('');
  const [pickCard, setPickCard] = useState(false);
  const [outdoorLights, setOutdoorLights] = useState(false);
  const gallery = useRef(null);
  const tiles = useRef(null);
  const scrolls = useRef({});
  useEffect(() => { Object.assign(session, { history, pins }); }, [history, pins]);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(''), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const scene = { profile, pins };
  const { person, summary: performance, notices } = resolvePage3ScenePerson(profile);
  const personName = person && (person.source === 'default' ? PERSON_NOTES.default[0] : person.label);
  const chosen = chosenSceneKeys(profile);
  const empty = !chosen.length && !person;
  const place = sceneChoice(profile, 'location');
  const warnings = sceneWarnings(profile);
  const outputs = [
    { title: 'Scene Prompt', note: '自然的街頭紀實感', copy: 'Scene prompt copied', value: empty ? '' : prompt },
    { title: 'Cinematic Prompt', note: '加強前中後景層次', copy: 'Cinematic prompt copied', value: empty ? '' : cinematicPrompt },
    { title: 'World Prompt', note: '著重地理與街區特色', copy: 'World prompt copied', value: empty ? '' : worldPrompt },
  ];
  const current = outputs[output];
  const justCopied = Boolean(copied) && copied === current.value;

  function commit(next) {
    if (next === scene) return;
    setHistory(recordScene(history, scene, next));
    setProfile(next.profile);
    setPins(next.pins);
  }
  function step(direction) {
    const result = stepScene(history, scene, direction);
    if (!result) return;
    setHistory(result.history);
    setProfile(result.scene.profile);
    setPins(result.scene.pins);
  }
  const choose = (key, id) => commit(setSceneChoice(scene, key, id));
  function pickPerson(source, cardId) {
    // 角色建模先展開角色卡，點卡片才帶入。
    setPickCard(source === 'character-lab');
    if (source === 'character-lab' && !cardId) return;
    if (source === 'none') { if (person) commit(setScenePerson(scene, null)); return; }
    const next = onReadPerson(source, cardId);
    if (next) commit(setScenePerson(scene, next));
  }
  function openField(key) {
    setField(key);
    if (narrowScreen()) {
      requestAnimationFrame(() => gallery.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  }

  const galleryKey = field + (field === 'location' ? country : '');
  const choices = field === 'person' ? PEOPLE : sceneOptions(profile, field)
    .filter(option => field !== 'location' || !country || option.group === country);
  const selectedId = field === 'person' ? (pickCard ? 'character-lab' : person?.source || 'none') : sceneChoice(profile, field)?.id;
  // 有室內光可選的地點，戶外光先收起來。
  const indoorLights = field === 'ambientLight' && choices.some(option => option.at);
  const options = indoorLights && !outdoorLights ? choices.filter(option => option.at || option.id === selectedId) : choices;
  const showCards = field === 'person' && (pickCard || person?.source === 'character-lab');
  const paused = field === 'person' ? '' : getPage3PausedReason(profile, field);
  useLayoutEffect(() => {
    const list = tiles.current;
    const selected = list.querySelector('[aria-pressed=true]');
    list.scrollTop = scrolls.current[galleryKey] ?? (selected ? selected.offsetTop - list.offsetTop - 6 : 0);
  }, [galleryKey]);

  const bystanders = sceneBystanders(profile);
  const architecture = useMemo(() => buildPage1WorldSceneArchitecture(profile), [profile]);
  const workbench = handoffOpen ? sceneHandoff(workbenchLocks, workbenchControls, architecture) : null;
  const carry = sceneCarryOver(profile);
  const left = [...carry.left.map(name => `「${name}」`), ...(person ? [`人物「${personName}」`] : [])];

  function rowItem(key) {
    if (key === 'person') return person ? { id: person.source, zh: personName } : null;
    return sceneChoice(profile, key);
  }
  function fieldRow(key) {
    const item = rowItem(key);
    const current = field === key;
    const pinned = pins.includes(key);
    const off = key === 'person' ? '' : getPage3PausedReason(profile, key);
    const only = key === 'position' && !item && !sceneOptions(profile, key).length && place;
    const value = item ? item.zh : only ? '只有一個位置' : '未指定';
    return <div key={key} className="scene-field">
      <div className="scene-item" data-current={current || undefined}>
        <button type="button" className="scene-go" data-paused={Boolean(off) || undefined} disabled={Boolean(only)}
          title={off ? `${value} · ${off}` : value} onClick={() => openField(key)}>
          <small>{shortLabel(key)}</small>
          {key === 'location' && item && <ScenePhoto field={key} item={item} mode={profile.sceneMode} />}
          <b data-empty={!item || undefined}>{value}</b>
        </button>
        {item && key !== 'person' && (current || pinned) && <button type="button" className="scene-icon scene-pin" aria-pressed={pinned} title="固定後，隨機不會換掉"
          aria-label={(pinned ? '放開' : '固定') + SCENE_LABELS[key]} onClick={() => commit(toggleScenePin(scene, key))}><Pin size={14} /></button>}
        {item && current && <button type="button" className="scene-icon" aria-label={`拿掉${SCENE_LABELS[key]}`}
          onClick={() => (key === 'person' ? commit(setScenePerson(scene, null)) : choose(key, ''))}><X size={15} /></button>}
      </div>
      {current && off && item && <p className="scene-why">{off}</p>}
    </div>;
  }

  return (
    <section className="page3-shell scene-shell" data-view={view}>
      <aside className="scene-rail" aria-label="目前場景">
        <div className="scene-head">
          <h2>目前場景</h2>
          <button type="button" className="scene-icon" aria-label="復原" title="復原" disabled={!history.past.length} onClick={() => step('undo')}><Undo2 size={17} /></button>
          <button type="button" className="scene-icon" aria-label="重做" title="重做" disabled={!history.future.length} onClick={() => step('redo')}><Redo2 size={17} /></button>
        </div>
        <div className="scene-fields">
          {fieldRow('location')}
          {[...RAIL_GROUPS, { label: '人物', keys: person ? ['person', ...SCENE_PERSON_KEYS] : ['person'] }].map(group => {
            // 只有一個欄位的組不需要標題。
            if (group.keys.length === 1) return fieldRow(group.keys[0]);
            const open = !folded.includes(group.label);
            const values = group.keys.map(key => rowItem(key)?.zh).filter(Boolean);
            return <div key={group.label} className="scene-group">
              <button type="button" className="scene-group-toggle" aria-expanded={open}
                onClick={() => setFolded(open ? [...folded, group.label] : folded.filter(label => label !== group.label))}>
                {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}<strong>{group.label}</strong>
                <span>{open ? '' : values.join('、')}</span><small>{values.length}/{group.keys.length}</small>
              </button>
              {open && group.keys.map(fieldRow)}
            </div>;
          })}
        </div>
        <div className="scene-random">
          <button type="button" disabled={!canRandomizeLocation(scene)} title="固定的不會換" onClick={() => commit(randomizeLocation(scene))}><Dices size={16} />換地點</button>
          <button type="button" title="固定的不會換" onClick={() => commit(randomizeShot(scene))}><Dices size={16} />換拍法</button>
          {person && <button type="button" onClick={() => commit(randomizeMoment(scene))}><Dices size={16} />換瞬間</button>}
          <button type="button" className="scene-link" disabled={empty} onClick={() => { commit(clearScene(scene)); onNotify('已全部拿掉，可按復原找回'); }}>全部拿掉</button>
        </div>
      </aside>

      <div className="scene-middle">
        <section className="scene-gallery" ref={gallery} data-field={field} aria-label={`${SCENE_LABELS[field]}圖庫`}>
          <div className="scene-head"><h2>{SCENE_LABELS[field]}</h2><span className="scene-muted">{choices.length} 款</span></div>
          {paused && <p className="scene-muted">{paused}。選擇會保留，換地點或視角後恢復。</p>}
          {field === 'position' && !options.length && !paused && <p className="scene-muted">這個地點或視角只有一個位置，不用選。換成街拍或城市看看。</p>}
          {field === 'crowdPosition' && !paused && <p className="scene-muted">未指定時為中景到遠景。</p>}
          {['crowd', 'crowdPosition'].includes(field) && bystanders.length > 0 && <div className="scene-person" role="status">
            <p>這次的路人・{bystanders.join('、')}</p>
            <button type="button" onClick={() => commit(rerollBystanders(scene))}>換一批路人</button>
          </div>}
          {field === 'person' && person && person.source !== 'default' && <div className="scene-person" role="status">
            <p>已匯入：{[person.label, ...performance].join('・')}</p>
            {notices.map(notice => <p key={notice}>{notice}</p>)}
            <button type="button" onClick={() => (person.source === 'character-lab' && !person.cardId ? setPickCard(true) : pickPerson(person.source, person.cardId))}>重新匯入</button>
          </div>}
          {indoorLights && <div className="scene-filters"><button type="button" aria-pressed={outdoorLights} onClick={() => setOutdoorLights(!outdoorLights)}>顯示戶外光</button></div>}
          {field === 'location' && <div className="scene-filters" role="group" aria-label="地點分類">
            {['', ...COUNTRIES].map(name => <button type="button" key={name} aria-pressed={country === name} onClick={() => setCountry(name)}>{name || '全部'}</button>)}
          </div>}
          <div className="scene-tiles" ref={tiles} data-text={!PICTURED.includes(field) || undefined} data-names={field === 'location' || undefined}
            onScroll={event => { scrolls.current[galleryKey] = event.currentTarget.scrollTop; }}>
            {options.map(option => {
              const conflict = !['location', 'person'].includes(field) && sceneConflict(profile, field, option.id);
              const pictured = PICTURED.includes(field);
              return <button type="button" key={option.id} className="scene-tile" aria-pressed={selectedId === option.id}
                onClick={() => (field === 'person' ? pickPerson(option.id) : choose(field, option.id))}>
                {pictured && <ScenePhoto field={field} item={option} mode={profile.sceneMode} />}
                <span>
                  {field === 'photographerStyle' ? <StyleCaption name={option.zh} /> : option.zh}
                  {!pictured && <small lang={option.note ? undefined : 'en'}>{option.note || option.en}</small>}
                  {conflict && <small className="scene-conflict">{conflict.text}</small>}
                </span>
              </button>;
            })}
            {showCards && <div className="scene-cards" role="group" aria-label="角色卡">
              {characterCards.map(card => <button type="button" key={card.id} aria-pressed={person?.cardId === card.id}
                onClick={() => pickPerson('character-lab', card.id)}>
                {cardPicture(card) && <img src={cardPicture(card)} alt="" width="640" height="954" loading="lazy" decoding="async" />}
                {card.label}
              </button>)}
            </div>}
          </div>
        </section>
        <section className="scene-center" aria-label="參考圖與 Prompt">
          <div className="scene-scroll">
            <div className="scene-picture">
              <div className="scene-frame">
                {place ? <ScenePhoto field="location" item={place} mode={profile.sceneMode} level="preview" />
                  : <span>選一個地點，這裡會顯示參考圖</span>}
                {profile.sceneMode && <button type="button" className="scene-icon scene-pin scene-mode-pin" aria-pressed={pins.includes('sceneMode')} title="固定後，隨機不會換掉"
                  aria-label={(pins.includes('sceneMode') ? '放開' : '固定') + SCENE_LABELS.sceneMode} onClick={() => commit(toggleScenePin(scene, 'sceneMode'))}><Pin size={16} /></button>}
                {place && <SourceZoom item={place} source={locationPreview(place.special ? 'special' : 'world', profile)} />}
              </div>
              <div className="scene-seg scene-modes" role="group" aria-label="場景模式">
                {MODE_CHOICES.map(({ id, label }) => <button type="button" key={id} aria-pressed={(profile.sceneMode || '') === id} onClick={() => choose('sceneMode', id)}>{label}</button>)}
              </div>
              {warnings.map(({ key, text }) => <div key={key} className="scene-warning" role="status">
                <span>{text}</span><button type="button" onClick={() => choose(key, '')}>拿掉</button>
              </div>)}
            </div>
            <div className="scene-views scene-seg" role="group" aria-label="切換內容">
              {VIEWS.map(([id, label]) => <button type="button" key={id} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
            </div>
            <div className="scene-output">
              <div className="scene-seg" role="group" aria-label="Prompt 版本">
                {outputs.map(({ title }, index) => <button type="button" key={title} aria-pressed={output === index} onClick={() => setOutput(index)}>{title}</button>)}
              </div>
              <button type="button" className="scene-copy" disabled={!current.value}
                onClick={() => { onCopyText(current.copy, current.value); setCopied(current.value); }}>
                {justCopied ? <><Check size={17} />已複製</> : <><Copy size={17} />複製 Prompt</>}
              </button>
              <p className="scene-text" aria-label={current.title}>{current.value || <span className="scene-muted">選擇場景後，這裡會產生 Prompt。</span>}</p>
              <p className="scene-muted">{current.note}</p>
              {place?.special ? <p className="scene-muted">特殊地點只有一張參考圖，切換視角會改變 Prompt，圖片不變。</p>
                : ['position', 'weather', 'season', 'crowd', 'crowdPosition', ...SCENE_PERSON_KEYS].some(key => profile[key]) && <p className="scene-muted">位置、天氣、季節、人潮與人物設定只改變 Prompt，參考圖不變。</p>}
              {!empty && <details className="scene-more">
                <summary>更多：場景摘要、Scene Anchor</summary>
                <div><span className="scene-muted">場景摘要</span><button type="button" disabled={!summary} onClick={() => onCopyText('Scene summary copied', summary)}><Copy size={15} />複製</button></div>
                <p className="scene-text">{summary}</p>
                <div><span className="scene-muted">Scene Anchor</span><button type="button" disabled={!anchor} onClick={() => onCopyText('Scene anchor copied', anchor)}><Copy size={15} />複製</button></div>
                <p className="scene-text">{anchor || '選擇地點後產生'}</p>
              </details>}
            </div>
          </div>
        </section>
      </div>

      <div className="scene-generate">
        <h2>生成圖像</h2>
        <DllPicProPanel
          brief
          handoff
          reading={current.title}
          workspaceId="場景建模"
          description="用場景 prompt 直接生成環境參考圖。"
          promptSources={[...outputs, { title: '場景摘要', value: empty ? '' : summary }, { title: 'Scene Anchor', value: empty ? '' : anchor }]
            .filter(({ value }) => value).map(({ title, value }) => ({ id: title, label: title, value }))}
          resultRegion={resultRegion}
        />
        <div className="scene-result" ref={setResultRegion} />
      </div>

      <div className="scene-actions">
        <button type="button" disabled={empty} onClick={onSaveCard}>加入 Saved Cards</button>
        <button type="button" disabled={!architecture.text} title={architecture.text ? undefined : '先選一個地點'} onClick={() => setHandoffOpen(true)}>帶回工作台</button>
      </div>

      {handoffOpen && <StudioDialog label="帶回 Prompt 工作台" className="scene-handoff" onClose={() => setHandoffOpen(false)}>
        <h2>帶回 Prompt 工作台</h2>
        <dl>
          {workbench && <><dt>目前</dt><dd>{workbench.scene}</dd></>}
          <dt>改用</dt><dd>{architecture.label}</dd>
          <dt>會帶過去</dt><dd>{carry.carried.join('、')}</dd>
          <dt>不會帶過去</dt><dd>{left.join('、') || '沒有'}</dd>
          {workbench && <><dt>工作台保留</dt><dd>{workbench.actor}{!workbench.changedLight && `、${workbench.lighting}`}</dd></>}
          {workbench?.changedLight && <><dt>工作台調整</dt><dd>{workbench.lighting} → {workbench.changedLight}</dd></>}
        </dl>
        {workbench?.sceneNote ? <p className="scene-warning" role="status">{workbench.sceneNote}</p>
          : <p className="scene-muted">會取代工作台原本的地點與固定構圖。</p>}
        <div className="scene-dialog-actions">
          <button type="button" className="secondary" onClick={() => setHandoffOpen(false)}>取消</button>
          <button type="button" data-initial-focus disabled={Boolean(workbench?.sceneNote)}
            onClick={() => { setHandoffOpen(false); onApplyToWorkbench(); }}>套用</button>
        </div>
      </StudioDialog>}
    </section>
  );
}
