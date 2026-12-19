import { SourceChoice } from '../features/visualAtlas/VisualAtlas.jsx';
import { locationPreview } from '../features/visualAtlas/catalog.js';
import { useId, useMemo, useState } from 'react';
import DllPicProPanel from './DllPicProPanel';
import '../styles/workspaceLabs.css';
import '../styles/modelNavigation.css';
import { sceneHandoff } from './modelNavigation.js';
import PromptPreviewCard from './PromptPreviewCard';
import { PAGE3_PERSON_OPTIONS } from '../lib/page3Person.js';
import { buildPage1WorldSceneArchitecture, resolvePage3ScenePerson } from '../lib/page3WorldScene.js';
import { buildPage3BatchPatch, getPage3ParameterFields, updatePage3Field } from '../features/page3/page3FieldActions.js';

function Page3SceneField({ label, value = '', options, onChange, className = '' }) {
  const id = useId();

  return (
    <div className={`field page3-parameter-field ${className}`}>
      <label htmlFor={id}><span>{label}</span></label>
      <select id={id} className={!value ? 'select-muted' : ''} value={value}
        onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.id} value={option.id} disabled={option.disabled}>{option.zh}</option>
        ))}
      </select>
    </div>
  );
}


export default function Page3Workspace({
  fieldConfig,
  fieldOptions,
  profile,
  setProfile,
  summary,
  anchor,
  prompt,
  cinematicPrompt,
  worldPrompt,
  onCopyText,
  onSaveCard,
  onPersonChange,
  onPreviewInWorkbench,
  workbenchLocks,
  workbenchControls,
}) {
  const [locationMode, setLocationMode] = useState(profile.specialLocation ? 'special' : 'world');
  const { person, summary: performanceSummary, notices } = resolvePage3ScenePerson(profile);
  const architecture = useMemo(() => buildPage1WorldSceneArchitecture(profile), [profile]);
  const workbench = useMemo(() => sceneHandoff(workbenchLocks, workbenchControls, architecture),
    [workbenchLocks, workbenchControls, architecture]);
  const hasImportedPerson = Boolean(person && person.source !== 'default');
  const builderFields = getPage3ParameterFields(fieldConfig);
  const nonePatch = buildPage3BatchPatch(fieldConfig, fieldOptions, profile, 'none');
  const allParametersNone = builderFields.every(({ key }) => profile[key] === nonePatch[key]);
  const activeLocationField = locationMode === 'special'
    ? { key: 'specialLocation', label: '特殊地點' }
    : { key: 'worldLocation', label: '世界地點' };

  const handleLocationModeChange = (mode) => {
    setLocationMode(mode);
    setProfile((prev) => ({
      ...prev,
      worldLocation: mode === 'world' ? prev.worldLocation : '',
      specialLocation: mode === 'special' ? prev.specialLocation : '',
    }));
  };

  const handleFieldChange = (key, value) => {
    if (key === 'worldLocation' && value) setLocationMode('world');
    if (key === 'specialLocation' && value) setLocationMode('special');
    setProfile((prev) => updatePage3Field(prev, key, value));
  };

  const handleBatchAction = (action) => {
    const patch = action === 'none' ? nonePatch : buildPage3BatchPatch(fieldConfig, fieldOptions, profile, 'random');
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const promptCards = [
    {
      title: '場景摘要',
      eyebrow: 'Summary',
      value: summary,
      placeholder: '尚未選擇場景條件。',
      variant: 'summary',
      description: '',
      copyLabel: 'Scene summary copied',
    },
    {
      title: 'Scene Anchor',
      eyebrow: 'Anchor',
      value: anchor,
      placeholder: '選擇場景條件後，這裡會生成短版場景錨點。',
      description: '',
      copyLabel: 'Scene anchor copied',
    },
    {
      title: 'Scene Prompt',
      eyebrow: 'Scene',
      value: prompt,
      placeholder: '這裡會生成世界街景攝影 prompt。',
      description: '以街頭攝影、器材痕跡與自然取景為主，適合生成日常感、隨手感或旅行紀實場景。',
      copyLabel: 'Scene prompt copied',
    },
    {
      title: 'Cinematic Prompt',
      eyebrow: 'Cinematic',
      value: cinematicPrompt,
      placeholder: '這裡會生成更強調電影感構圖與空間層次的城市場景 prompt。',
      description: '在同一地點基礎上加強電影感、空間層次與前中後景關係，適合更有敘事張力的城市畫面。',
      copyLabel: 'Cinematic prompt copied',
    },
    {
      title: 'World Prompt',
      eyebrow: 'World',
      value: worldPrompt,
      placeholder: '這裡會生成更偏城市地理、街區文化與環境邏輯的 prompt。',
      description: '強調城市地理、街區文化與環境邏輯，適合建立地點 reference、空景系列或世界觀場景。',
      copyLabel: 'World prompt copied',
    },
  ];

  return (
    <section className="page3-shell">
      <section className="lock-panel page3-panel">
        <div className="lock-panel-header">
          <div>
            <div className="lock-title">Page3 World Street Scene</div>
            <p className="lock-subtitle">以攝影作品、器材、拍攝手法、取景方式與真實城市錨點建立自然語言場景 prompt。</p>
          </div>
        </div>

        <div className="control-section">
          <div className="control-section-header">
            <div>
              <div className="control-section-title">Scene Builder</div>
              <p className="workspace-panel-copy">先決定地點來源，再組合攝影器材、拍法、取景與環境光。</p>
            </div>
          </div>
          <div className="location-mode-panel">
            <div className="segmented-control" role="group" aria-label="地點來源">
              <button
                type="button"
                className={locationMode === 'world' ? 'segmented-control-active' : 'secondary'}
                aria-pressed={locationMode === 'world'}
                onClick={() => handleLocationModeChange('world')}
              >
                世界地點
              </button>
              <button
                type="button"
                className={locationMode === 'special' ? 'segmented-control-active' : 'secondary'}
                aria-pressed={locationMode === 'special'}
                onClick={() => handleLocationModeChange('special')}
              >
                特殊地點
              </button>
            </div>
            <Page3SceneField
              className="location-mode-field"
              label={activeLocationField.label}
              value={profile[activeLocationField.key]}
              options={fieldOptions[activeLocationField.key]}
              onChange={(value) => handleFieldChange(activeLocationField.key, value)}
            />
            <SourceChoice key={locationMode} source={locationPreview(locationMode,profile)} />
          </div>
          {!architecture.text && <p className="workspace-panel-copy" role="status">目前使用通用場景。選擇地點後可預覽地標與空間配置。</p>}
          <div className="page3-parameter-toolbar">
            <div className="control-section-title">場景參數</div>
            <div className="page3-field-actions" role="group" aria-label="場景參數批次操作">
              <button type="button" className="secondary" aria-pressed={allParametersNone}
                onClick={() => handleBatchAction('none')}>全無</button>
              <button type="button" className="secondary" onClick={() => handleBatchAction('random')}>隨機</button>
            </div>
          </div>
          <div className="lock-grid detail-lock-grid">
            {builderFields.map((field) => (
              <Page3SceneField
                key={field.key}
                label={field.label}
                value={profile[field.key]}
                options={fieldOptions[field.key]}
                onChange={(value) => handleFieldChange(field.key, value)}
              />
            ))}
          </div>
        </div>

        <div className="control-section">
          <div className="control-section-header">
            <div className="control-section-title">人物</div>
          </div>
          <label className="field">
            <span>人物來源</span>
            <select value={person?.source || 'none'} onChange={(event) => onPersonChange(event.target.value)}>
              {PAGE3_PERSON_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
          {hasImportedPerson && (
            <div className="control-actions">
              <button type="button" className="secondary" onClick={() => onPersonChange(person.source)}>重新匯入</button>
              <div role="status">
                <p className="workspace-panel-copy">
                  已匯入：{person.label}{performanceSummary.length > 0 && `・${performanceSummary.join('・')}`}
                </p>
                {notices.map(notice => <p key={notice} className="workspace-panel-copy">{notice}</p>)}
              </div>
            </div>
          )}
        </div>

        {onPreviewInWorkbench && <section className="model-handoff" aria-label="場景套用前預覽">
          <h3>帶回 Prompt 工作台</h3>
          <div id="scene-handoff">
            {workbench && <dl>
              <div><dt>目前</dt><dd>{workbench.scene}</dd></div>
              <div><dt>改用</dt><dd>{architecture.label || '請先選擇世界地點或特殊地點'}</dd></div>
              <div><dt>保留</dt><dd>{workbench.actor}{!workbench.changedLight && `、${workbench.lighting}`}</dd></div>
              {workbench.changedLight && <div><dt>調整</dt><dd>{workbench.lighting} → {workbench.changedLight}</dd></div>}
            </dl>}
            {workbench?.sceneNote ? <p>{workbench.sceneNote}</p>
              : <p>確認套用後才會取代原地點與固定構圖，帶入場景和拍攝資訊。場景建模的人物不會帶回。</p>}
          </div>
          <button type="button" className="secondary" onClick={() => onPreviewInWorkbench()} disabled={!architecture.text} aria-describedby="scene-handoff">
            到工作台 D 區預覽套用
          </button>
        </section>}
        <div className="control-actions">
          <div className="control-actions-main">
            <button className="primary-cta" onClick={onSaveCard} disabled={!prompt}>
              加入 Saved Cards
            </button>
          </div>
        </div>
      </section>

      <section className="lock-panel page3-output-panel reference-output-panel">
        <div className="reference-output-header">
          <div>
            <div className="control-section-title">Reference Outputs</div>
            <p className="workspace-panel-copy">參考輸出包含場景摘要、錨點與三種場景 Prompt。</p>
          </div>
          <span className="reference-output-count">{promptCards.length} outputs</span>
        </div>
        <div className="prompt-preview-grid">
          {promptCards.map((card, index) => (
            <PromptPreviewCard
              key={card.title}
              {...card}
              fullWidth={promptCards.length % 2 === 1 && index === promptCards.length - 1}
              onCopy={(text) => onCopyText(card.copyLabel, text)}
            />
          ))}
        </div>
        <DllPicProPanel
              workspaceId="場景建模"
          title="DLL_PIC Pro"
          description="用場景 prompt 直接生成環境參考圖。"
          promptSources={promptCards
            .filter((card) => card.value)
            .map((card) => ({ id: card.title, label: card.title, value: card.value }))}
          defaultSourceId="Scene Prompt"
        />
      </section>
    </section>
  );
}
