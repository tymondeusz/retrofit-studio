// Structured Gameplay Field Schemas & Configurable Region Content Bindings

export const FIELD_SCHEMAS = {
  events: [
    { key: 'Immediate_Nuance', label: 'Immediate Nuance', multiline: false },
    { key: 'Challenge_Escalation', label: 'Challenge Escalation', multiline: true },
    { key: 'Matching_Tags_Role', label: 'Matching Tags & Role', multiline: false },
    { key: 'Solution_Reward', label: 'Solution Reward', multiline: false },
    { key: 'Category', label: 'Event Category', multiline: false },
    { key: 'Border_Colour', label: 'Hazard / Border Colour', multiline: false },
  ],
  remedies: [
    { key: 'Tier', label: 'Remedy Tier', multiline: false },
    { key: 'AP_Cost', label: 'AP Cost', multiline: false },
    { key: 'Budget_Shift', label: 'Budget Adjustment', multiline: false },
    { key: 'Carbon_Shift', label: 'Carbon Shift', multiline: false },
    { key: 'Energy_Shift', label: 'Energy Shift', multiline: false },
    { key: 'Comfort_Shift', label: 'Comfort Shift', multiline: false },
    { key: 'Physics_TradeOff', label: 'Physics Trade-Off', multiline: false },
    { key: 'Solution_Tag', label: 'Solution Tag', multiline: false },
    { key: 'Board_Effect', label: 'Board Effect', multiline: true },
  ],
  seasons: [
    { key: 'Season', label: 'Season', multiline: false },
    { key: 'Rounds', label: 'Applicable Rounds', multiline: false },
    { key: 'Default_Neutral_Hazard', label: 'Default Neutral Hazard', multiline: false },
    { key: 'Seasonal_Rule', label: 'Seasonal Rule', multiline: true },
    { key: 'Gameplay_Impact', label: 'Gameplay Impact', multiline: true },
  ],
  surges: [
    { key: 'Hazard_Colour', label: 'Hazard Colour', multiline: false },
    { key: 'Season', label: 'Season', multiline: false },
    { key: 'Outbreak_And_Board_Effect', label: 'Outbreak & Board Effect', multiline: true },
    { key: 'Carbon_Shock', label: 'Carbon Shock', multiline: false },
    { key: 'Energy_Shock', label: 'Energy Shock', multiline: false },
    { key: 'Comfort_Shock', label: 'Comfort Shock', multiline: false },
    { key: 'Budget_Shock', label: 'Budget Shock', multiline: false },
  ],
  custom: [
    { key: 'Subtitle', label: 'Subtitle / Heading', multiline: false },
    { key: 'CostText', label: 'Cost / Resource Line', multiline: false },
    { key: 'RulesText', label: 'Rules / Gameplay Effect', multiline: true },
  ],
};

export function getSchemaForCard(card, deck) {
  if (deck?.fieldSchema && Array.isArray(deck.fieldSchema) && deck.fieldSchema.length > 0) {
    return deck.fieldSchema;
  }
  const tbl = card?.sourceTable || deck?.sourceTable || 'custom';
  return FIELD_SCHEMAS[tbl] || FIELD_SCHEMAS.custom;
}

/**
 * Returns effective structured gameplay fields for a card:
 * raw sourceData merged with explicit card.fieldOverrides and card.customFields.
 */
export function getEffectiveCardFields(card) {
  if (!card) return {};
  return {
    ...(card.sourceData || {}),
    ...(card.customFields || {}),
    ...(card.fieldOverrides || {}),
  };
}

/**
 *Canonical display-content resolver from structured fields + explicit overrides.
 */
export function resolveCardDisplayContent(card) {
  if (!card) return { title: '', cost: '', effectHeading: '', effect: '', number: '', fields: {} };
  const f = getEffectiveCardFields(card);
  const hasSource = Boolean(card.sourceTable && (card.sourceData || card.fieldOverrides));

  let derivedCost = card.cost || '';
  let derivedEffect = card.effect || '';
  let derivedHeading = card.effectHeading || '';

  if (hasSource) {
    if (card.sourceTable === 'remedies') {
      const ap = f.AP_Cost ?? '';
      const budget = f.Budget_Shift ?? '£0';
      const cShift = f.Carbon_Shift ?? '0';
      const eShift = f.Energy_Shift ?? '0';
      const comShift = f.Comfort_Shift ?? '0';
      derivedCost = `Cost: ${budget} | ${ap}\nSliders: C ${cShift} · E ${eShift} · Com ${comShift}`;
      const parts = [];
      if (f.Physics_TradeOff) parts.push(`Trade-off: ${f.Physics_TradeOff}`);
      if (f.Solution_Tag) parts.push(f.Solution_Tag);
      if (f.Board_Effect) parts.push(f.Board_Effect);
      derivedEffect = parts.join('\n');
    } else if (card.sourceTable === 'seasons') {
      const parts = [];
      if (f.Season || f.Rounds) parts.push(`${f.Season || ''} (${f.Rounds || ''})`.trim());
      if (f.Default_Neutral_Hazard) parts.push(`Hazard: ${f.Default_Neutral_Hazard}`);
      if (f.Seasonal_Rule) parts.push(f.Seasonal_Rule);
      if (f.Gameplay_Impact) parts.push(f.Gameplay_Impact);
      derivedEffect = parts.join('\n');
    } else if (card.sourceTable === 'surges') {
      const shocks = [
        `C ${f.Carbon_Shock ?? '0'}`,
        `E ${f.Energy_Shock ?? '0'}`,
        `Com ${f.Comfort_Shock ?? '0'}`,
        `Budget ${f.Budget_Shock ?? '£0'}`,
      ].join(' · ');
      derivedEffect = `${f.Season || ''} | ${f.Hazard_Colour || ''} Surge\n${f.Outbreak_And_Board_Effect || ''}\nShocks: ${shocks}`;
    } else if (card.sourceTable === 'events') {
      const parts = [];
      if (f.Immediate_Nuance) parts.push(`Immediate: ${f.Immediate_Nuance}`);
      if (f.Challenge_Escalation) parts.push(`Escalation: ${f.Challenge_Escalation}`);
      if (f.Matching_Tags_Role) parts.push(`Match: ${f.Matching_Tags_Role}`);
      if (f.Solution_Reward) parts.push(`Reward: ${f.Solution_Reward}`);
      derivedEffect = parts.join('\n');
    }
  } else if (card.customFields || card.fieldOverrides) {
    if (f.Subtitle) derivedHeading = f.Subtitle;
    if (f.CostText) derivedCost = f.CostText;
    if (f.RulesText) derivedEffect = f.RulesText;
  }

  const displayNum = card.displayNumber !== undefined
    ? card.displayNumber
    : (card.number !== undefined ? card.number : (f.Card_ID || ''));

  return {
    title: card.title !== undefined && card.title !== '' ? card.title : (f.Title || ''),
    cost: card._userEditedCost ? card.cost : derivedCost,
    effectHeading: card._userEditedHeading ? card.effectHeading : derivedHeading,
    effect: card._userEditedEffect ? card.effect : derivedEffect,
    number: displayNum,
    fields: f,
  };
}

/**
 * Resolves the text string for a specific region given its binding configuration.
 * Supports:
 * - 'auto' (or omitted): maps standard region IDs (title, cost, number, effectHeading, effect, choice*)
 * - 'field:<Key>': binds directly to a single structured gameplay field
 * - 'template:<Pattern>': interpolates {FieldName} tokens
 * - 'static:<Text>': static deck/template label text
 */
export function resolveRegionBoundText(regionKey, binding, card, resolvedDisplay) {
  const disp = resolvedDisplay || resolveCardDisplayContent(card);
  const fields = disp.fields || getEffectiveCardFields(card);

  // Explicit per-card custom region text override
  if (card?.regionTextOverrides && card.regionTextOverrides[regionKey] !== undefined) {
    return card.regionTextOverrides[regionKey];
  }

  const b = binding || 'auto';
  if (b.startsWith('field:')) {
    const fieldKey = b.slice(6).trim();
    if (fieldKey === 'Title') return disp.title;
    if (fieldKey === 'DisplayNumber') return disp.number;
    return fields[fieldKey] !== undefined ? String(fields[fieldKey]) : '';
  }
  if (b.startsWith('template:')) {
    const pattern = b.slice(9);
    return pattern.replace(/\{([A-Za-z0-9_]+)\}/g, (_, k) => {
      if (k === 'Title') return disp.title;
      if (k === 'DisplayNumber') return disp.number;
      return fields[k] !== undefined ? String(fields[k]) : '';
    }).trim();
  }
  if (b.startsWith('static:')) {
    return b.slice(7);
  }

  // Default 'auto' binding by region role/id
  if (regionKey === 'title') return (disp.title || '').toUpperCase();
  if (regionKey === 'cost') return disp.cost || '';
  if (regionKey === 'number') return disp.number || '';
  if (regionKey === 'effectHeading') return disp.effectHeading || '';
  if (regionKey === 'effect') return disp.effect || '';
  if (regionKey === 'choiceLabelA') return card?.choiceLabelA || 'A';
  if (regionKey === 'choiceLabelB') return card?.choiceLabelB || 'B';
  if (regionKey === 'choiceA') return card?.choiceA || '';
  if (regionKey === 'choiceB') return card?.choiceB || '';

  // For custom regions without explicit binding, check fields[regionKey]
  if (fields[regionKey] !== undefined) return String(fields[regionKey]);
  return '';
}
