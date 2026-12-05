// Canonical display-content resolver from reconciled sourceData
export function resolveCardDisplayContent(card) {
  if (!card) return { title: '', cost: '', effectHeading: '', effect: '', number: '' };
  const s = card.sourceData;
  if (!s) {
    return {
      title: card.title || '',
      cost: card.cost || '',
      effectHeading: card.effectHeading || '',
      effect: card.effect || '',
      number: card.number || '',
    };
  }

  let derivedCost = card.cost || '';
  let derivedEffect = card.effect || '';
  let derivedHeading = card.effectHeading || '';

  if (card.sourceTable === 'remedies') {
    const ap = s.AP_Cost || '';
    const budget = s.Budget_Shift ?? '£0';
    const cShift = s.Carbon_Shift ?? '0';
    const eShift = s.Energy_Shift ?? '0';
    const comShift = s.Comfort_Shift ?? '0';
    derivedCost = `Cost: ${budget} | ${ap}\nSliders: C ${cShift} · E ${eShift} · Com ${comShift}`;
    const parts = [];
    if (s.Physics_TradeOff) parts.push(`Trade-off: ${s.Physics_TradeOff}`);
    if (s.Solution_Tag) parts.push(s.Solution_Tag);
    if (s.Board_Effect) parts.push(s.Board_Effect);
    derivedEffect = parts.join('\n');
  } else if (card.sourceTable === 'seasons') {
    const parts = [];
    if (s.Season || s.Rounds) parts.push(`${s.Season || ''} (${s.Rounds || ''})`.trim());
    if (s.Default_Neutral_Hazard) parts.push(`Hazard: ${s.Default_Neutral_Hazard}`);
    if (s.Seasonal_Rule) parts.push(s.Seasonal_Rule);
    if (s.Gameplay_Impact) parts.push(s.Gameplay_Impact);
    derivedEffect = parts.join('\n');
  } else if (card.sourceTable === 'surges') {
    const shocks = [
      `C ${s.Carbon_Shock ?? '0'}`,
      `E ${s.Energy_Shock ?? '0'}`,
      `Com ${s.Comfort_Shock ?? '0'}`,
      `Budget ${s.Budget_Shock ?? '£0'}`,
    ].join(' · ');
    derivedEffect = `${s.Season || ''} | ${s.Hazard_Colour || ''} Surge\n${s.Outbreak_And_Board_Effect || ''}\nShocks: ${shocks}`;
  } else if (card.sourceTable === 'events') {
    const parts = [];
    if (s.Immediate_Nuance) parts.push(`Immediate: ${s.Immediate_Nuance}`);
    if (s.Challenge_Escalation) parts.push(`Escalation: ${s.Challenge_Escalation}`);
    if (s.Matching_Tags_Role) parts.push(`Match: ${s.Matching_Tags_Role}`);
    if (s.Solution_Reward) parts.push(`Reward: ${s.Solution_Reward}`);
    derivedEffect = parts.join('\n');
  }

  return {
    title: card.title || s.Title || '',
    cost: card._userEditedCost ? card.cost : derivedCost,
    effectHeading: card._userEditedHeading ? card.effectHeading : derivedHeading,
    effect: card._userEditedEffect ? card.effect : derivedEffect,
    number: card.number || s.Card_ID || '',
  };
}
