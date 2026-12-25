import { useEffect, useRef, useState } from 'react';
import { Copy, Dices, Redo2, Star, Undo2 } from 'lucide-react';
import '../styles/sceneBuilder.css';
import '../styles/characterStudio.css';
import { characterHandoff } from './modelNavigation.js';
import DllPicProPanel from './DllPicProPanel';
import StudioDialog from './StudioDialog.jsx';
import { PerformancePhoto } from '../features/visualAtlas/VisualAtlas.jsx';
import { withPicture } from '../features/visualAtlas/jewelry.js';
import { CHARACTER_CARD_SCENE_POSES, EYEWEAR_MODE_OPTIONS, getCompatibleHairVariants, resolveCharacterCard } from '../lib/characterCardLab';
import * as Studio from '../features/page2/characterStudio.js';

const TABS = { gpt: 'GPT', 'grok-z-image': 'Z-Image', ai: 'AI', headshot: '大頭照', 'four-view': '四視圖', 'full-body-reference': '全身參考' };
const FIELDS = { who: '角色', hair: '髮型', eyewear: '眼鏡', outfit: '衣櫃', pose: '場景用姿勢', expression: '場景用表情', note: '補充描述' };
const LENGTHS = [['', '全部長度'], ['long', '長髮'], ['medium', '中長髮'], ['bob', '鮑伯頭'], ['short', '短髮'], ['updo', '盤髮']];
const COLORS = [['', '全部髮色'], ['black-hair', '黑髮'], ['brown-hair', '棕髮'], ['dyed', '染髮']];
const POSES = [['', '全部'], ['standing', '站'], ['sitting', '坐'], ['squatting', '蹲'], ['kneeling', '跪'], ['lying', '躺']];
const plainName = zh => zh?.replace(/^(套裝|連身)：((短版|長版)｜)?/, '') || '';
const picture = card => card.primaryReferenceImage && `${import.meta.env.BASE_URL}${card.primaryReferenceImage}`;

function Filters({ label, items, value, onPick }) {
  return <div className="scene-filters" role="group" aria-label={label}>
    {items.map(([id, zh, marked]) => <button type="button" key={id || 'all'} aria-pressed={value === id} data-marked={marked || undefined} onClick={() => onPick(id)}>{zh}</button>)}
  </div>;
}

export default function Page2Workspace({ characterCards, sceneExpressions, profile, setProfile, studio, setStudio, composed,
  onSaveCard, onApplyToPage1, onCopyText, workbenchLocks, workbenchControls }) {
  const [field, setField] = useState('who');
  const [who, setWho] = useState({ group: '', length: '', color: '' });
  const [slot, setSlot] = useState('top');
  const [group, setGroup] = useState('');
  const [tab, setTab] = useState('full-body-reference');
  const [view, setView] = useState('set');
  const [history, setHistory] = useState({ past: [], future: [] });
  const [confirming, setConfirming] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const [resultRegion, setResultRegion] = useState(null);
  const gallery = useRef(null);

  const card = resolveCharacterCard(characterCards, profile.characterProfileId);
  const entry = Studio.entryOf(studio, card.id), look = Studio.lookOf(studio, card.id);
  const { bundle, pieces } = composed;
  const current = bundle.outputs.find(output => output.id === tab) || bundle.outputs[0];
  const hairVariants = getCompatibleHairVariants(card);
  const hair = hairVariants.find(variant => variant.id === profile.hairVariantId) || hairVariants[0];
  const eyewear = EYEWEAR_MODE_OPTIONS.find(option => option.id === profile.eyewearMode);
  const pose = CHARACTER_CARD_SCENE_POSES.find(action => action.id === profile.scenePoseId);
  const expression = sceneExpressions.find(option => option.id === profile.sceneExpressionId);
  const worn = pieces.filter(piece => piece.included);
  const wornText = worn.map(piece => piece.zh).join('、') || '只要人物';
  const lookTitle = look?.name || '角色原裝';

  function commit(nextProfile, nextStudio = studio) {
    setHistory({ past: [...history.past.slice(-29), { profile, studio }], future: [] });
    setProfile(nextProfile);
    setStudio(nextStudio);
    setShowResult(false);
    setConfirming(false);
  }
  function step(from, to) {
    const target = history[from].at(-1);
    if (!target) return;
    setHistory({ [from]: history[from].slice(0, -1), [to]: [...history[to], { profile, studio }] });
    setProfile(target.profile);
    setStudio(target.studio);
    setShowResult(false);
    setConfirming(false);
  }
  const edit = patch => commit({ ...profile, ...patch });
  const editStudio = next => commit(profile, next);
  const editLook = next => editStudio(Studio.updateLook(studio, card.id, next));
  function choose(id) {
    const next = Studio.switchCharacter(studio, profile, id, characterCards);
    if (next.profile !== profile) commit(next.profile, next.studio);
  }
  const roll = () => {
    const others = characterCards.filter(item => item.id !== card.id);
    choose(others[Math.floor(Math.random() * others.length)].id);
  };
  function toggleLayer(key) {
    const chosen = profile.includedWardrobeLayers || [];
    const next = chosen.includes(key) ? chosen.filter(item => item !== key) : [...chosen, key];
    edit({ includedWardrobeLayers: next, outputMode: next.length ? 'included-wardrobe' : 'pure-character' });
  }
  const changeEyewear = eyewearMode => {
    const chosen = new Set(profile.includedWardrobeLayers || []);
    if (eyewearMode === 'glasses-off') chosen.delete('eyewear');
    else if (eyewearMode === 'glasses-on' || card.defaultWardrobeLayers.eyewear) chosen.add('eyewear');
    edit({ eyewearMode, includedWardrobeLayers: [...chosen], outputMode: chosen.size ? 'included-wardrobe' : 'pure-character' });
  };
  function openField(key) {
    setField(key);
    setGroup('');
    if (window.matchMedia('(max-width: 959px)').matches) {
      requestAnimationFrame(() => gallery.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  }
  function newLook() {
    editStudio(Studio.addLook(studio, card.id));
    openField('outfit');
  }
  useEffect(() => { gallery.current?.querySelector('.scene-tiles')?.scrollTo({ top: 0 }); }, [field, slot]);

  const row = (key, title, sub) => <div className="scene-item" data-current={field === key || undefined}>
    <button type="button" className="scene-go" onClick={() => openField(key)}><span><b>{title}</b><small>{sub}</small></span></button>
  </div>;
  const tile = (key, chosen, onClick, media, title, sub, extra) => <button type="button" key={key} className="scene-tile" aria-pressed={chosen} onClick={onClick} {...extra}>
    {media}<span>{title}{sub && <small>{sub}</small>}</span>
  </button>;

  // ---- 角色 ----
  const shown = (who.group === 'recent' ? studio.recent.map(id => characterCards.find(item => item.id === id)).filter(Boolean)
    : characterCards.filter(item => who.group !== 'favorite' || studio.favorites.includes(item.id)))
    .filter(item => (!who.length || item.hairTags?.includes(who.length)) && (!who.color || item.hairTags?.includes(who.color)));
  const whoGallery = () => <>
    <Filters label="角色清單" value={who.group} onPick={value => setWho({ ...who, group: value })}
      items={[['', '全部'], ['favorite', `收藏 ${studio.favorites.length}`], ['recent', '最近用過']]} />
    <Filters label="髮長" value={who.length} onPick={length => setWho({ ...who, length })} items={LENGTHS} />
    <Filters label="髮色" value={who.color} onPick={color => setWho({ ...who, color })} items={COLORS} />
    {!shown.length && <p className="scene-muted">沒有符合的角色。</p>}
    <div className="scene-tiles character-people">
      {shown.map(item => <div key={item.id} className="character-person">
        {tile(item.id, item.id === card.id, () => choose(item.id), <img src={picture(item)} alt="" width="640" height="954" loading="lazy" decoding="async" />, item.label)}
        <button type="button" className="character-star" aria-pressed={studio.favorites.includes(item.id)} aria-label={`收藏 ${item.label}`} title="收藏"
          onClick={() => setStudio(Studio.toggleFavorite(studio, item.id))}><Star size={15} /></button>
      </div>)}
    </div>
  </>;

  // ---- 衣櫃 ----
  function closet() {
    const looks = <div className="scene-filters character-looks" role="group" aria-label="造型">
      <button type="button" aria-pressed={!look} onClick={() => editStudio(Studio.chooseLook(studio, card.id, ''))}>角色原裝</button>
      {entry.looks.map(item => <button type="button" key={item.id} aria-pressed={look?.id === item.id} onClick={() => editStudio(Studio.chooseLook(studio, card.id, item.id))}>{item.name}</button>)}
      <button type="button" onClick={newLook}>＋ 新造型</button>
    </div>;
    if (!look) return <>{looks}<p className="scene-muted">原裝不能改。按「新造型」後可以換任何一件，沒換的沿用原裝。</p>
      <div className="character-original">{pieces.map(piece => <div key={piece.layer}><b>{piece.label}・{piece.zh}</b><p lang="en">{piece.prompt}</p></div>)}</div></>;
    const model = Studio.closetModel(look);
    const cat = model.cats.find(item => item.id === slot), accessoryTab = Studio.ACCESSORY_TABS.find(item => item.id === slot);
    const items = accessoryTab ? Studio.accessoryItems(model, slot) : cat.items.filter(item => !item.random && item.id !== 'random');
    const groups = [...new Set(items.map(item => item.group).filter(Boolean))];
    const list = items.filter(item => !groups.includes(group) || item.group === group);
    const rowNow = !accessoryTab && model.rows.find(item => item.id === slot && item.state === 'on');
    const accessories = accessoryTab ? Studio.wornInTab(model, slot) : [];
    const has = id => model.rows.some(item => item.id === id && item.state === 'on');
    const detail = name => {
      const control = Studio.detailOptions(model, name);
      return <label key={name}>{control.label.replace(/^(上身|下身|外套|連身|鞋子?|襪類?)(?=..)/, '')}<select value={control.value} onChange={event => editLook(Studio.setDetail(look, name, event.target.value))}>
        {control.options.map(option => <option key={option.id} value={option.id}>{option.zh}</option>)}</select></label>;
    };
    const details = rowNow ? [...(model.palette && Studio.GARMENTS.slice(0, 5).includes(slot) ? [model.palette] : []), ...(rowNow.details || [])]
      : accessories.flatMap(piece => model.catalog.plain[piece.slot]?.extras.map(control => control.key) || []);
    return <>{looks}
      <div className="character-lookbar">
        <input key={look.id} defaultValue={look.name} maxLength={20} aria-label="造型名稱"
          onBlur={event => { const name = event.target.value.trim(); if (name && name !== look.name) editLook({ ...look, name }); }} />
        <button type="button" onClick={() => confirming ? editStudio(Studio.dropLook(studio, card.id, look.id)) : setConfirming(true)}>{confirming ? '確定刪除' : '刪除造型'}</button>
      </div>
      <Filters label="衣服" value={slot} onPick={value => { setSlot(value); setGroup(''); }}
        items={Studio.GARMENTS.map(id => [id, model.cats.find(item => item.id === id).label, has(id)])} />
      <Filters label="配件" value={slot} onPick={value => { setSlot(value); setGroup(''); }}
        items={Studio.ACCESSORY_TABS.map(item => [item.id, item.label, Studio.wornInTab(model, item.id).length > 0])} />
      {rowNow && <div className="character-now"><b>{plainName(rowNow.item.zh)}</b><button type="button" onClick={() => editLook(Studio.removeGarment(look, slot))}>拿掉</button></div>}
      {accessories.map(piece => <div key={piece.slot} className="character-now"><b>{piece.item?.zh}</b><button type="button" onClick={() => editLook(Studio.removeAccessory(look, piece.slot))}>拿掉</button></div>)}
      {details.length > 0 && <div className="character-details">{details.map(detail)}</div>}
      {groups.length > 1 && items.length > 12 && <Filters label="分類" value={groups.includes(group) ? group : ''} onPick={setGroup} items={[['', '全部'], ...groups.map(name => [name, name])]} />}
      <div className="scene-tiles character-clothes">
        {list.map(item => tile(item.id, accessoryTab ? accessories.some(piece => piece.id === item.id) : cat.value === item.id,
          () => editLook(accessoryTab ? Studio.pickAccessory(look, slot, item.id) : Studio.pickGarment(look, slot, item.id)),
          <PerformancePhoto item={accessoryTab ? withPicture(item) : item} variant={item.atlasVariant} />, plainName(item.zh)))}
      </div>
    </>;
  }

  const galleries = {
    who: whoGallery,
    hair: () => <div className="scene-tiles" data-text>{hairVariants.map(variant => tile(variant.id, hair.id === variant.id, () => edit({ hairVariantId: variant.id }), null,
      variant.id === 'default' ? '原本的髮型' : variant.label, Studio.HAIR_NOTES[variant.id]))}</div>,
    eyewear: () => <div className="scene-tiles" data-text>{EYEWEAR_MODE_OPTIONS.map(option => tile(option.id, profile.eyewearMode === option.id, () => changeEyewear(option.id), null, option.label))}</div>,
    outfit: closet,
    pose: () => <><Filters label="姿勢分類" value={group} onPick={setGroup} items={POSES} />
      <p className="scene-muted">只在場景建模匯入人物時使用。</p>
      <div className="scene-tiles" data-text>
        {!group && tile('', !pose, () => edit({ scenePoseId: '' }), null, '未指定')}
        {CHARACTER_CARD_SCENE_POSES.filter(action => !group || action.family === group).map(action => tile(action.id, pose?.id === action.id, () => edit({ scenePoseId: action.id }), null, action.zh))}
      </div></>,
    expression: () => <><p className="scene-muted">只在場景建模匯入人物時使用。</p>
      <div className="scene-tiles">
        {tile('', !expression, () => edit({ sceneExpressionId: '' }), null, '未指定')}
        {sceneExpressions.map(option => tile(option.id, expression?.id === option.id, () => edit({ sceneExpressionId: option.id }),
          <PerformancePhoto item={option} variant="natural" />, option.zh))}
      </div></>,
    note: () => <><p className="scene-muted">只用在 {card.label}，換角色不會帶過去。</p>
      <textarea className="character-note" rows={8} aria-label="臨時角色描述" placeholder="本次角色的臨時補充描述（英文）"
        value={profile.promptOverrideText} onChange={event => edit({ promptOverrideText: event.target.value })} /></>,
  };

  const handoff = handoffOpen ? characterHandoff(workbenchLocks, workbenchControls, profile, characterCards,
    (locks, next, cards) => Studio.characterWorkbenchLocks(locks, next, look, cards)) : null;
  const carried = worn.map(piece => piece.zh);

  return (
    <section className="page2-shell scene-shell character-shell" data-view={view}>
      <aside className="scene-rail" aria-label="角色設定">
        <div className="scene-head">
          <h2>角色設定</h2>
          <button type="button" className="scene-icon" aria-label="復原" title="復原" disabled={!history.past.length} onClick={() => step('past', 'future')}><Undo2 size={17} /></button>
          <button type="button" className="scene-icon" aria-label="重做" title="重做" disabled={!history.future.length} onClick={() => step('future', 'past')}><Redo2 size={17} /></button>
        </div>
        <div className="scene-items">
          {row('who', card.label, '角色')}
          {row('hair', hair.label, '髮型')}
          {row('eyewear', eyewear?.label, '眼鏡')}
          {row('outfit', lookTitle, entry.looks.length ? `衣櫃有 ${entry.looks.length} 套造型` : '衣櫃')}
          <div className="character-pieces">{pieces.map(piece => piece.changed
            ? <div key={'new' + piece.layer} className="character-piece"><small>{piece.label}</small><span>{piece.zh}</span><i>換</i></div>
            : <label key={piece.layer} className="character-piece">
              <input type="checkbox" checked={piece.included} disabled={piece.layer === 'eyewear' && profile.eyewearMode === 'glasses-on'} onChange={() => toggleLayer(piece.layer)} />
              <small>{piece.label}</small><span>{piece.zh}</span></label>)}</div>
          {row('pose', pose?.zh || '未指定', '場景用姿勢')}
          {row('expression', expression?.zh || '未指定', '場景用表情')}
          {row('note', profile.promptOverrideText.trim() || '沒有補充', '補充描述')}
        </div>
        <div className="scene-random">
          <button type="button" onClick={roll}><Dices size={15} />抽一位</button>
          <button type="button" className="character-apply" onClick={() => setHandoffOpen(true)}>帶回工作台</button>
        </div>
      </aside>

      <section className="scene-gallery" ref={gallery} aria-label={`${FIELDS[field]}圖庫`}>
        <div className="scene-head"><h2>{FIELDS[field]}</h2><span className="scene-muted">{field === 'who' ? `${shown.length} 位` : card.label}</span></div>
        {galleries[field]()}
      </section>

      <section className="scene-center" aria-label="角色與 Prompt">
        <div className="scene-scroll">
          <div className="scene-picture">
            <div className="character-summary" data-result={showResult || undefined}>
              <button type="button" className="character-face" hidden={showResult} aria-label={`放大 ${card.label}`} onClick={() => setZoom(true)}><img src={picture(card)} alt="" /></button>
              <div className="scene-result" ref={setResultRegion} hidden={!showResult} />
              <dl hidden={showResult}>
                <dt>角色</dt><dd>{card.label}</dd><dt>髮型</dt><dd>{hair.label}</dd><dt>造型</dt><dd>{lookTitle}</dd><dt>穿搭</dt><dd>{wornText}</dd>
              </dl>
            </div>
            {(resultCount > 0 || showResult) && <div className="scene-seg" role="group" aria-label="切換圖片">
              <button type="button" aria-pressed={!showResult} onClick={() => setShowResult(false)}>參考圖</button>
              <button type="button" aria-pressed={showResult} onClick={() => setShowResult(true)}>生成結果</button>
            </div>}
          </div>
          <div className="scene-views scene-seg" role="group" aria-label="切換內容">
            {[['set', '設定'], ['out', 'Prompt 與生成']].map(([id, zh]) => <button type="button" key={id} aria-pressed={view === id} onClick={() => setView(id)}>{zh}</button>)}
          </div>
          <div className="scene-output">
            <div className="scene-seg character-outputs" role="group" aria-label="Prompt 版本">
              {bundle.outputs.map(output => <button type="button" key={output.id} aria-pressed={current.id === output.id} onClick={() => setTab(output.id)}>{TABS[output.id]}</button>)}
            </div>
            <div className="scene-actions">
              <button type="button" onClick={() => onCopyText(`${current.label} copied`, current.value)}><Copy size={15} />複製</button>
              <button type="button" onClick={onSaveCard}>加入收藏卡</button>
            </div>
            <p className="scene-text" aria-label={current.label}>{current.value}</p>
          </div>
        </div>
        <div className="scene-generate">
          <DllPicProPanel
            brief
            handoff
            reading={current.label}
            workspaceId="角色建模"
            description="用角色 prompt 生成角色 reference。"
            promptSources={bundle.outputs.map(output => ({ id: output.label, label: output.label, value: output.value }))}
            resultRegion={resultRegion}
            onGenerate={() => setShowResult(true)}
            onResultCount={setResultCount}
          />
        </div>
      </section>

      {zoom && <StudioDialog label={`${card.label} 參考圖`} className="character-zoom" onClose={() => setZoom(false)}>
        <img src={picture(card)} alt={card.label} />
        <button type="button" data-initial-focus onClick={() => setZoom(false)}>關閉</button>
      </StudioDialog>}

      {handoffOpen && <StudioDialog label="帶回 Prompt 工作台" className="scene-handoff" onClose={() => setHandoffOpen(false)}>
        <h2>帶回 Prompt 工作台</h2>
        {handoff && <dl>
          <dt>人物</dt><dd>{handoff.before.actor} → 單人・{card.label}</dd>
          <dt>外觀</dt><dd>{hair.label}・{eyewear?.label}{profile.promptOverrideText.trim() && '・含臨時角色描述'}</dd>
          <dt>穿搭</dt><dd>{carried.join('、') || '不帶入角色穿搭'}</dd>
          {handoff.cleared.length > 0 && <><dt>清除</dt><dd>{handoff.cleared.join('、')}</dd></>}
          {handoff.changed.length > 0 && <><dt>調整</dt><dd>{handoff.changed.join('、')}</dd></>}
          {handoff.kept.length > 0 && <><dt>保留</dt><dd>{handoff.kept.join('、')}</dd></>}
        </dl>}
        {handoff?.before.imported && <p className="scene-muted">抓拍目前沿用已匯入的人物，請回到一般拍攝查看角色卡。</p>}
        {(pose || expression) && <p className="scene-muted">場景用姿勢與表情僅供場景建模匯入。</p>}
        <div className="scene-dialog-actions">
          <button type="button" className="secondary" onClick={() => setHandoffOpen(false)}>取消</button>
          <button type="button" data-initial-focus onClick={() => { setHandoffOpen(false); onApplyToPage1(); }}>套用</button>
        </div>
      </StudioDialog>}
    </section>
  );
}
