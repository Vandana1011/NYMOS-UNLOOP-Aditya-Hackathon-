import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle, AlertTriangle, ArrowLeft, CheckCircle2,
  CircleHelp, Clock3, Headphones, Pause, Play, RotateCcw, ShieldCheck,
  Sparkles, TrendingDown, TrendingUp, Volume2, XCircle
} from 'lucide-react';
import mockInvestigation from '../mocks/investigation-results.json';
import './InvestigationResults.css';

const statusConfig = {
  supported: { label: 'claim.supported', icon: CheckCircle2, className: 'supported' },
  verify: { label: 'claim.verify', icon: CircleHelp, className: 'verify' },
  misleading: { label: 'claim.misleading', icon: XCircle, className: 'misleading' },
};

function SectionHeading({ eyebrow, title, description }) {
  return <div className="ir-section-heading">
    {eyebrow && <span className="ir-eyebrow">{eyebrow}</span>}
    <h2>{title}</h2>
    {description && <p>{description}</p>}
  </div>;
}

function StatePanel({ type = 'unavailable', title, message, onRetry }) {
  const Icon = type === 'error' ? AlertCircle : type === 'empty' ? CircleHelp : AlertTriangle;
  return <div className={`ir-state ir-state-${type}`} role={type === 'error' ? 'alert' : 'status'}>
    <Icon size={22} aria-hidden="true" />
    <div><strong>{title}</strong><p>{message}</p>
      {onRetry && <button className="ir-button ir-button-outline" onClick={onRetry}>Try again</button>}
    </div>
  </div>;
}

function ScoreRing({ score, t }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  return <div className="ir-score-wrap">
    <div className="ir-score-ring" style={{ '--score': `${safeScore * 3.6}deg` }} aria-label={t('score.value', { score: safeScore })}>
      <div className="ir-score-inner"><strong>{safeScore}</strong><span>/ 100</span></div>
    </div>
    <span className="ir-demo-tag">{t('demo.label')}</span>
  </div>;
}

function HighlightedText({ text, triggers = [] }) {
  if (!text) return null;
  const words = [...triggers].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!words.length) return <>{text}</>;
  const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  return <>{text.split(regex).map((part, index) =>
    words.some((word) => word.toLowerCase() === part.toLowerCase())
      ? <mark key={`${part}-${index}`}>{part}</mark>
      : <span key={`${part}-${index}`}>{part}</span>
  )}</>;
}

function ClaimCard({ claim, t }) {
  const config = statusConfig[claim.status] || statusConfig.verify;
  const Icon = config.icon;
  return <article className="ir-claim-card">
    <div className="ir-claim-top"><h3>{claim.claim}</h3><span className={`ir-status ${config.className}`}><Icon size={14} />{t(config.label)}</span></div>
    <p>{claim.explanation || t('claim.noExplanation')}</p>
    {claim.evidence ? <div className="ir-evidence"><strong>{t('claim.evidence')}</strong><p>{claim.evidence}</p></div> : <StatePanel type="empty" title={t('states.noEvidenceTitle')} message={t('states.noEvidenceMessage')} />}
    {claim.sourceUrl && <a className="ir-source-link" href={claim.sourceUrl} target="_blank" rel="noreferrer">{t('claim.viewSource')} ↗</a>}
  </article>;
}

export default function InvestigationResults({ data = mockInvestigation, state = 'success', onRetry, previousInvestigation = false }) {
  const { t } = useTranslation();
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState('en');
  const [quantity, setQuantity] = useState(1);

  const score = data?.influenceScore?.value;
  const validScore = Number.isFinite(score) && score >= 0 && score <= 100;
  const showPauseReminder = validScore && score > 70;
  const totalOffer = useMemo(() => (Number(data?.product?.offerPrice) || 0) * quantity, [data, quantity]);

  const speakSummary = () => {
    if (!(typeof window !== 'undefined' && 'speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
  t('voice.spokenSummary', { lng: voiceLanguage })
);
    utterance.lang = voiceLanguage === 'te' ? 'te-IN' : voiceLanguage === 'hi' ? 'hi-IN' : 'en-US';
    utterance.onend = () => setVoicePlaying(false);
    utterance.onerror = () => setVoicePlaying(false);
    window.speechSynthesis.speak(utterance);
    setVoicePlaying(true);
  };

  const toggleVoice = () => {
    if (!(typeof window !== 'undefined' && 'speechSynthesis' in window)) return;
    if (voicePlaying) {
      window.speechSynthesis.pause();
      setVoicePlaying(false);
    } else if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setVoicePlaying(true);
    } else {
      speakSummary();
    }
  };

  const changeLanguage = (language) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setVoiceLanguage(language);
    setVoicePlaying(false);
  };

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  if (state === 'loading') return <main className="ir-page"><div className="ir-container"><div className="ir-skeleton" /><div className="ir-skeleton ir-skeleton-short" /><div className="ir-skeleton" /><p className="ir-loading-text">{t('states.loading')}</p></div></main>;
  if (state === 'error') return <main className="ir-page"><div className="ir-container"><StatePanel type="error" title={t('states.errorTitle')} message={t('states.errorMessage')} onRetry={onRetry} /></div></main>;
  if (state === 'unavailable' || !data) return <main className="ir-page"><div className="ir-container"><StatePanel title={t('states.unavailableTitle')} message={t('states.unavailableMessage')} /></div></main>;

  const product = data.product || {};
  const insights = data.psychologicalInsights || [];
  const claims = data.claims || [];
  const ingredients = data.ingredientComparison || [];
  const reviews = data.reviewIntelligence || {};
  const techniques = data.influenceScore?.contributingTechniques || [];

  return <main className="ir-page">
    <div className="ir-container">
      <button className="ir-back" onClick={() => window.history.back()}><ArrowLeft size={16} /> {t('common.back')}</button>
      <header className="ir-page-header">
        <div><span className="ir-eyebrow">{t('results.eyebrow')}</span><h1>{t('results.title')}</h1><p>{t('results.subtitle')}</p></div>
        <span className="ir-demo-tag"><Sparkles size={13} /> {t('demo.label')}</span>
      </header>

      {previousInvestigation && <div className="ir-previous" role="status"><Clock3 size={19} /><div><strong>{t('previous.title')}</strong><p>{t('previous.message')}</p></div></div>}

      <section className="ir-product-card ir-panel">
        <div className="ir-product-copy"><span className="ir-eyebrow">{t('product.details')}</span><h2>{product.name || t('states.unavailableTitle')}</h2><p>{product.offerDetails || t('states.unavailableMessage')}</p>
          <div className="ir-price-row"><div><span>{t('product.originalPrice')}</span><strong className="ir-old-price">{product.originalPrice != null ? `${product.currency || '₹'}${product.originalPrice}` : '—'}</strong></div><div><span>{t('product.offerPrice')}</span><strong className="ir-offer-price">{product.offerPrice != null ? `${product.currency || '₹'}${product.offerPrice}` : '—'}</strong></div>
            {product.discountLabel && <span className="ir-discount">{product.discountLabel}</span>}</div>
        </div>
        <div className="ir-product-art"><ShieldCheck size={44} /><span>{t('product.offerSummary')}</span></div>
      </section>

      <section className="ir-panel ir-score-panel">
        <div><span className="ir-eyebrow">{t('score.eyebrow')}</span><h2>{t('score.title')}</h2><p>{data.influenceScore?.explanation || t('states.unavailableMessage')}</p>
          <div className="ir-technique-list">{techniques.length ? techniques.map((item) => <div className="ir-technique" key={item.name}><div><span>{item.name}</span><strong>{item.contribution}%</strong></div><div className="ir-meter"><span style={{ width: `${Math.max(0, Math.min(100, item.contribution || 0))}%` }} /></div></div>) : <StatePanel type="unavailable" title={t('states.unavailableTitle')} message={t('states.unavailableMessage')} />}</div>
        </div>
        <ScoreRing score={validScore ? score : 0} t={t} />
      </section>

      {showPauseReminder && <aside className="ir-pause-reminder"><AlertTriangle size={22} /><div><strong>{t('pause.title')}</strong><p>{t('pause.message')}</p></div></aside>}

      <section className="ir-section"><SectionHeading eyebrow={t('insights.eyebrow')} title={t('insights.title')} description={t('insights.description')} />
        <div className="ir-insight-grid">{insights.length ? insights.map((insight) => <article className="ir-insight-card" key={insight.type}><div className="ir-insight-card-top"><span>{insight.type}</span><span className="ir-insight-level">{insight.level || t('insights.detected')}</span></div><p><HighlightedText text={insight.description} triggers={insight.triggerWords || []} /></p><div className="ir-trigger-line"><span>{t('insights.triggers')}:</span> {(insight.triggerWords || []).length ? insight.triggerWords.map((word) => <mark key={word}>{word}</mark>) : <span>—</span>}</div></article>) : <StatePanel type="empty" title={t('states.noEvidenceTitle')} message={t('states.noEvidenceMessage')} />}</div>
      </section>

      <section className="ir-section"><SectionHeading eyebrow={t('claims.eyebrow')} title={t('claims.title')} description={t('claims.description')} />
        <div className="ir-claims">{claims.length ? claims.map((claim) => <ClaimCard key={claim.id} claim={claim} t={t} />) : <StatePanel type="empty" title={t('states.noEvidenceTitle')} message={t('states.noEvidenceMessage')} />}</div>
      </section>

      <section className="ir-section"><SectionHeading eyebrow={t('ingredients.eyebrow')} title={t('ingredients.title')} description={t('ingredients.description')} />
        {ingredients.length ? <div className="ir-table-wrap"><table className="ir-table"><thead><tr><th>{t('ingredients.advertised')}</th><th>{t('ingredients.label')}</th><th>{t('ingredients.status')}</th></tr></thead><tbody>{ingredients.map((item) => <tr key={item.id}><td>{item.advertisedClaim}</td><td>{item.labelInformation || <span className="ir-muted">{t('states.unavailableShort')}</span>}</td><td><span className={`ir-status ${statusConfig[item.status]?.className || 'verify'}`}>{t(statusConfig[item.status]?.label || 'claim.verify')}</span></td></tr>)}</tbody></table></div> : <StatePanel type="unavailable" title={t('states.unavailableTitle')} message={t('states.unavailableMessage')} />}
      </section>

      <section className="ir-section"><SectionHeading eyebrow={t('reviews.eyebrow')} title={t('reviews.title')} description={t('reviews.description')} />
        <div className="ir-review-grid"><article className="ir-review-card"><TrendingUp size={20} /><span>{t('reviews.positive')}</span><p>{reviews.positiveFeedback || t('states.unavailableMessage')}</p></article><article className="ir-review-card"><TrendingDown size={20} /><span>{t('reviews.complaints')}</span><p>{reviews.commonComplaints || t('states.unavailableMessage')}</p></article><article className="ir-review-card"><Sparkles size={20} /><span>{t('reviews.sentiment')}</span><p>{reviews.sentimentSummary || t('states.unavailableMessage')}</p></article></div>
      </section>

      <section className="ir-section ir-decision-section"><SectionHeading eyebrow={t('decision.eyebrow')} title={t('decision.title')} description={t('decision.description')} />
        <div className="ir-decision-grid"><div className="ir-calculator ir-panel"><h3>{t('decision.calculator')}</h3><label htmlFor="ir-quantity">{t('decision.quantity')}</label><div className="ir-quantity"><button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label={t('decision.decrease')}>−</button><input id="ir-quantity" type="number" min="1" max="99" value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} /><button onClick={() => setQuantity((q) => Math.min(99, q + 1))} aria-label={t('decision.increase')}>+</button></div><div className="ir-total"><span>{t('decision.total')}</span><strong>{product.offerPrice != null ? `${product.currency || '₹'}${totalOffer.toFixed(2)}` : '—'}</strong></div><p>{t('decision.calculatorNote')}</p></div>
          <div className="ir-neutral-card"><ShieldCheck size={24} /><h3>{t('decision.neutralTitle')}</h3><p>{t('decision.neutralMessage')}</p><ul><li>{t('decision.checkNeed')}</li><li>{t('decision.comparePrice')}</li><li>{t('decision.reviewTerms')}</li></ul></div></div>
      </section>

      <section className="ir-section ir-voice-section"><div className="ir-voice-card"><div className="ir-voice-icon"><Headphones size={25} /></div><div className="ir-voice-content"><span className="ir-eyebrow">{t('voice.eyebrow')}</span><h2>{t('voice.title')}</h2><p>{t('voice.description')}</p><div className="ir-voice-controls"><label htmlFor="ir-voice-language">{t('voice.language')}</label><select id="ir-voice-language" value={voiceLanguage} onChange={(e) => changeLanguage(e.target.value)}><option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option></select><button className="ir-button" onClick={toggleVoice}>{voicePlaying ? <Pause size={15} /> : <Play size={15} />} {voicePlaying ? t('voice.pause') : t('voice.play')}</button><button className="ir-button ir-button-outline" onClick={speakSummary}><RotateCcw size={15} /> {t('voice.replay')}</button></div><p className="ir-voice-note"><Volume2 size={14} /> {t('voice.integrationNote')}</p></div></div></section>

      <footer className="ir-disclaimer"><ShieldCheck size={18} /><p><strong>{t('disclaimer.title')}</strong> {t('disclaimer.message')}</p></footer>
    </div>
  </main>;
}
