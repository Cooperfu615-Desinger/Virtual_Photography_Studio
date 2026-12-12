import { useMemo, useRef, useState } from 'react';
import '../styles/workspaceLabs.css';
import '../features/page2/characterCard.css';
import '../styles/modelNavigation.css';
import { characterHandoff } from './modelNavigation.js';
import DllPicProPanel from './DllPicProPanel';
import {
  CHARACTER_CARD_LAYER_KEYS,
  CHARACTER_CARD_SCENE_POSES,
  EYEWEAR_MODE_OPTIONS,
  getCompatibleHairVariants,
  getEffectiveCharacterCardWardrobeLayers,
  normalizeCharacterCardVariant,
  resolveCharacterCard,
} from '../lib/characterCardLab';
import { copyTextToClipboard } from '../lib/clipboard';

const CHARACTER_CARDS_PER_PAGE = 10;

const OUTPUT_COPY_LABELS = {
  gpt: 'GPT',
  'grok-z-image': 'Z-Image',
  ai: 'AI',
  headshot: '大頭照',
  'four-view': '四視圖',
  'full-body-reference': '全身 Reference',
};

const OUTPUT_COPY_ORDER = [
  'gpt',
  'headshot',
  'grok-z-image',
  'four-view',
  'ai',
  'full-body-reference',
];

function getLayerEntries(card, eyewearMode = 'default') {
  const layerMap = getEffectiveCharacterCardWardrobeLayers(card, { eyewearMode });
  return CHARACTER_CARD_LAYER_KEYS
    .map((key) => layerMap[key])
    .filter(Boolean);
}

export default function Page2Workspace({
  characterCards,
  sceneExpressions,
  profile,
  setProfile,
  promptBundle,
  onSaveCard,
  onApplyToPage1,
  workbenchLocks,
  workbenchControls,
}) {
  const [cardPage, setCardPage] = useState(0);
  const configHeading = useRef(null);
  const selectedCard = useRef(null);
  const [copyStatus, setCopyStatus] = useState('');
  const activeCard = resolveCharacterCard(characterCards, profile.characterProfileId);
  const handoff = useMemo(() => activeCard && characterHandoff(workbenchLocks, workbenchControls, profile, characterCards),
    [activeCard, workbenchLocks, workbenchControls, profile, characterCards]);
  const hairVariants = useMemo(() => getCompatibleHairVariants(activeCard), [activeCard]);
  const layerEntries = useMemo(
    () => getLayerEntries(activeCard, profile.eyewearMode),
    [activeCard, profile.eyewearMode]
  );
  const includedLayers = new Set(profile.includedWardrobeLayers || []);
  const outputs = promptBundle.outputs || [];
  const orderedCopyOutputs = OUTPUT_COPY_ORDER
    .map((id) => outputs.find((output) => output.id === id))
    .filter(Boolean);
  const totalPages = Math.max(1, Math.ceil(characterCards.length / CHARACTER_CARDS_PER_PAGE));
  const safeCardPage = Math.min(cardPage, totalPages - 1);
  const visibleCards = characterCards.slice(
    safeCardPage * CHARACTER_CARDS_PER_PAGE,
    safeCardPage * CHARACTER_CARDS_PER_PAGE + CHARACTER_CARDS_PER_PAGE
  );
  const visibleStart = characterCards.length === 0 ? 0 : safeCardPage * CHARACTER_CARDS_PER_PAGE + 1;
  const visibleEnd = safeCardPage * CHARACTER_CARDS_PER_PAGE + visibleCards.length;
  const focusSettings = () => {
    configHeading.current?.focus({ preventScroll: true });
    configHeading.current?.scrollIntoView({ block: 'start' });
  };
  const returnToCard = () => {
    const index = characterCards.findIndex(card => card.id === activeCard.id);
    if (index < 0) return;
    setCardPage(Math.floor(index / CHARACTER_CARDS_PER_PAGE));
    requestAnimationFrame(() => {
      selectedCard.current?.focus({ preventScroll: true });
      selectedCard.current?.scrollIntoView({ block: 'center' });
    });
  };

  const updateProfile = (patch) => {
    setProfile((prev) => normalizeCharacterCardVariant({ ...prev, ...patch }, characterCards));
  };

  const selectCharacterCard = (card) => {
    const nextLayers = getLayerEntries(card, 'default').map((layer) => layer.key);
    updateProfile({
      characterProfileId: card.id,
      hairVariantId: 'default',
      eyewearMode: 'default',
      includedWardrobeLayers: nextLayers,
      outputMode: nextLayers.length > 0 ? 'included-wardrobe' : 'pure-character',
    });
  };

  const toggleLayer = (layerKey) => {
    if (layerKey === 'eyewear' && profile.eyewearMode === 'glasses-on') return;
    const validLayerKeys = new Set(layerEntries.map((layer) => layer.key));
    const next = includedLayers.has(layerKey)
      ? (profile.includedWardrobeLayers || []).filter((key) => key !== layerKey)
      : [...(profile.includedWardrobeLayers || []), layerKey];
    const normalizedLayers = CHARACTER_CARD_LAYER_KEYS.filter((key) => validLayerKeys.has(key) && next.includes(key));
    updateProfile({
      includedWardrobeLayers: normalizedLayers,
      outputMode: normalizedLayers.length > 0 ? 'included-wardrobe' : 'pure-character',
    });
  };

  const changeEyewearMode = (eyewearMode) => {
    const validLayerKeys = new Set(getLayerEntries(activeCard, eyewearMode).map((layer) => layer.key));
    const nextLayerSet = new Set(profile.includedWardrobeLayers || []);

    if (eyewearMode === 'glasses-on') nextLayerSet.add('eyewear');
    if (eyewearMode === 'glasses-off') nextLayerSet.delete('eyewear');
    if (eyewearMode === 'default' && activeCard?.defaultWardrobeLayers?.eyewear) nextLayerSet.add('eyewear');

    const nextLayers = CHARACTER_CARD_LAYER_KEYS.filter((key) => validLayerKeys.has(key) && nextLayerSet.has(key));
    updateProfile({
      eyewearMode,
      includedWardrobeLayers: nextLayers,
      outputMode: nextLayers.length > 0 ? 'included-wardrobe' : 'pure-character',
    });
  };

  const copyOutput = (output) => {
    if (!output.value) return;
    const status = `${output.label} copied`;

    setCopyStatus('Copying...');
    window.setTimeout(async () => {
      try {
        await Promise.race([
          copyTextToClipboard(output.value),
          new Promise((_, reject) => window.setTimeout(() => reject(new Error('Copy timeout')), 1400)),
        ]);
        setCopyStatus(status);
      } catch {
        setCopyStatus('Copy failed');
      }
      window.setTimeout(() => setCopyStatus(''), 1800);
    }, 0);
  };

  return (
    <section className="page2-shell character-card-lab-shell">
      <section className="lock-panel page2-panel character-card-picker-workspace">
        <div className="lock-panel-header">
          <div>
            <div className="lock-title">Character Card Lab</div>
            <p className="lock-subtitle">角色卡設定與 PAGE1 匯入控制</p>
          </div>
        </div>

        <div className="character-card-picker-panel">
          <div className="character-card-toolbar">
            <div className="control-section-title">選擇角色卡</div>
            <div className="character-card-page-controls" aria-label="角色卡分頁">
              <span>{visibleStart}-{visibleEnd} / {characterCards.length}</span>
              <button
                type="button"
                className="secondary character-card-page-btn"
                onClick={() => setCardPage((page) => Math.max(0, page - 1))}
                disabled={safeCardPage === 0}
              >
                上一頁
              </button>
              <button
                type="button"
                className="secondary character-card-page-btn"
                onClick={() => setCardPage((page) => Math.min(totalPages - 1, page + 1))}
                disabled={safeCardPage >= totalPages - 1}
              >
                下一頁
              </button>
            </div>
          </div>

          {activeCard && <div className="model-card-jump">
            <span role="status">已選擇 <strong>{activeCard.label}</strong></span>
            <button type="button" className="secondary" aria-controls="model-character-settings" onClick={focusSettings}>前往角色設定</button>
          </div>}
          <div className="character-card-grid character-card-grid-large">
            {visibleCards.map((card) => (
              <button
                key={card.id}
                type="button"
                ref={profile.characterProfileId === card.id ? selectedCard : null}
                aria-pressed={profile.characterProfileId === card.id}
                className={profile.characterProfileId === card.id ? 'character-card-option active' : 'character-card-option'}
                onClick={() => selectCharacterCard(card)}
              >
                {card.primaryReferenceImage ? (
                  <img
                    src={`${import.meta.env.BASE_URL}${card.primaryReferenceImage}`}
                    alt=""
                    width="640"
                    height="954"
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
                <span>{card.label}</span>
                {profile.characterProfileId === card.id && <span aria-hidden="true" className="model-card-check">✓</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="character-card-lab-side-column">
        {activeCard ? (
          <section id="model-character-settings" className="lock-panel page2-panel character-card-config-panel">
            <div className="model-active-character">
              {activeCard.primaryReferenceImage && <img src={`${import.meta.env.BASE_URL}${activeCard.primaryReferenceImage}`} width="48" height="60" alt="" />}
              <div>
                <h2 ref={configHeading} tabIndex={-1}>{activeCard.label}</h2>
                <span>角色設定與 PAGE1 匯入</span>
              </div>
              <button type="button" className="secondary" onClick={returnToCard}>回到選角</button>
            </div>

            <div className="character-card-control-group">
              <div className="control-section-title">髮型變化</div>
              <div className="character-card-chip-grid character-card-hair-grid">
                {hairVariants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={profile.hairVariantId === variant.id}
                    className={profile.hairVariantId === variant.id ? 'character-card-chip active' : 'character-card-chip'}
                    onClick={() => updateProfile({ hairVariantId: variant.id })}
                  >
                    {variant.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="character-card-control-group">
              <div className="control-section-title">眼鏡</div>
              <div className="character-card-segmented">
                {EYEWEAR_MODE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={profile.eyewearMode === option.id}
                    className={profile.eyewearMode === option.id ? 'character-card-chip active' : 'character-card-chip'}
                    onClick={() => changeEyewearMode(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="character-card-control-group">
              <div className="control-section-title">服裝帶入 PAGE1</div>
              <div className="character-card-layer-list character-card-layer-chip-list">
                {layerEntries.map((layer) => {
                  const lockedByEyewearMode = layer.key === 'eyewear' && profile.eyewearMode === 'glasses-on';
                  return (
                    <button
                      key={layer.key}
                      type="button"
                      aria-pressed={includedLayers.has(layer.key)}
                      className={includedLayers.has(layer.key) ? 'character-card-layer active' : 'character-card-layer'}
                      onClick={() => toggleLayer(layer.key)}
                      disabled={lockedByEyewearMode}
                    >
                      <span>{layer.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="character-card-control-group">
              <div className="control-section-title">場景用神情姿態</div>
              <label className="field">
                <span>場景用姿勢</span>
                <select value={profile.scenePoseId || ''} onChange={(event) => updateProfile({ scenePoseId: event.target.value })}>
                  <option value="">未指定</option>
                  {CHARACTER_CARD_SCENE_POSES.map(action => <option key={action.id} value={action.id}>{action.zh}</option>)}
                </select>
              </label>
              <label className="field">
                <span>場景用表情</span>
                <select value={sceneExpressions.some(option => option.id === profile.sceneExpressionId) ? profile.sceneExpressionId : ''}
                  onChange={(event) => updateProfile({ sceneExpressionId: event.target.value })}>
                  <option value="">未指定</option>
                  {sceneExpressions.map(option => <option key={option.id} value={option.id}>{option.zh}</option>)}
                </select>
              </label>
            </div>

            <details className="character-card-advanced">
              <summary>進階 Override</summary>
              <label className="field">
                <span>臨時角色描述</span>
                <textarea
                  className="text-input page2-prompt-textarea"
                  rows={4}
                  value={profile.promptOverrideText}
                  onChange={(event) => updateProfile({ promptOverrideText: event.target.value })}
                  placeholder="本次角色卡變體的臨時補充描述"
                />
              </label>
            </details>

            {handoff && <section className="model-handoff" id="character-handoff" aria-label="帶回 Prompt 工作台前預覽">
              <h3>帶回 Prompt 工作台</h3>
              <dl>
                <div><dt>人物</dt><dd>{handoff.before.actor} → 單人 · {activeCard.label}</dd></div>
                {handoff.before.layers.length > 0 && <div><dt>原穿搭</dt><dd>{handoff.before.layers.join('、')}</dd></div>}
                <div><dt>外觀</dt><dd>{hairVariants.find(variant => variant.id === profile.hairVariantId)?.label} · {EYEWEAR_MODE_OPTIONS.find(option => option.id === profile.eyewearMode)?.label}{profile.promptOverrideText.trim() && ' · 含臨時角色描述'}</dd></div>
                <div><dt>帶入</dt><dd>{handoff.layers.join('、') || '不帶入角色穿搭'}</dd></div>
                {handoff.cleared.length > 0 && <div><dt>清除</dt><dd>{handoff.cleared.join('、')}</dd></div>}
                {handoff.changed.length > 0 && <div><dt>調整</dt><dd>{handoff.changed.join('、')}</dd></div>}
                {handoff.kept.length > 0 && <div><dt>保留</dt><dd>{handoff.kept.join('、')}</dd></div>}
              </dl>
              {handoff.before.imported && <p>抓拍目前沿用已匯入的人物，請回到一般拍攝查看角色卡。</p>}
              {(profile.scenePoseId || profile.sceneExpressionId) && <p>場景用姿勢與表情僅供場景建模匯入。</p>}
            </section>}
            <div className="control-actions character-card-import-actions">
              <div className="control-actions-main">
                <button type="button" className="primary-cta" aria-describedby={handoff ? 'character-handoff' : undefined} onClick={onApplyToPage1} disabled={!activeCard}>
                  匯回 PAGE1
                </button>
              </div>
            </div>
          </section>
        ) : null}

        <section className="lock-panel page2-output-panel reference-output-panel">
          <div className="reference-output-header">
            <div>
              <div className="control-section-title">Character Card Outputs</div>
              <p className="workspace-panel-copy">六組 Prompt 與 DLL_PIC Pro</p>
            </div>
            <span className="reference-output-count">{outputs.length} outputs</span>
          </div>

          <div className="character-card-output-layout">
            <div className="character-card-copy-board">
              <div className="character-card-output-actions">
                {orderedCopyOutputs.map((output) => (
                  <button
                    key={output.id}
                    type="button"
                    className="primary-copy-btn character-card-copy-button"
                    onClick={() => copyOutput(output)}
                    disabled={!output.value}
                    aria-label={`Copy ${output.label}`}
                    title={`Copy ${output.label}`}
                  >
                    {OUTPUT_COPY_LABELS[output.id] || output.label}
                  </button>
                ))}
              </div>

              {copyStatus ? <div className="character-card-copy-status">{copyStatus}</div> : null}

              <button className="secondary character-card-save-button" type="button" onClick={onSaveCard} disabled={!outputs.length}>
                加入 Saved Cards
              </button>
            </div>

            <DllPicProPanel
              workspaceId="角色建模"
              title="DLL_PIC Pro"
              description="選擇 Prompt 來源後生成角色 reference"
              promptSources={outputs.map((output) => ({ id: output.id, label: output.label, value: output.value }))}
              defaultSourceId="full-body-reference"
              compact
            />
          </div>
        </section>
      </div>
    </section>
  );
}
