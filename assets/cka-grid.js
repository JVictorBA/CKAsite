/* Ordem automática de largada do CKA (regulamento, item 8).
 * 1ª etapa: tomada de tempo, informada no Admin.
 * Demais: classificação invertida, com o líder em último entre os que correram a etapa anterior.
 * Quem faltou à etapa anterior larga no fim; faltas mais recentes primeiro, estreantes por último.
 */
(root => {
  const DISCARDS_FROM_ROUND = 6;
  /**
   * pilotIds: pilotos ativos
   * ranking:  ids do 1º ao último colocado
   * rounds:   números das etapas anteriores já realizadas
   * attended: (pilotId, round) => boolean
   */
  function order({ pilotIds, ranking, rounds, attended }) {
    const place = new Map(ranking.map((id, index) => [id, index + 1]));
    const placeOf = id => place.get(id) ?? ranking.length + 1;
    if (!rounds.length) return pilotIds.map(id => ({ id, reason: 'qualifying' }));
    const done = [...rounds].sort((a, b) => b - a), previous = done[0];
    const list = pilotIds.map(id => {
      const last = done.find(round => attended(id, round)) ?? 0;
      const reason = last === previous ? 'inverted' : last ? 'missed' : 'newcomer';
      return { id, reason, last, place: placeOf(id), previous };
    });
    const late = item => item.reason === 'inverted' ? 0 : 1;
    return list.sort((a, b) => late(a) - late(b) || (late(a) ? b.last - a.last : 0) || b.place - a.place);
  }
  root.CKAGrid = { order, DISCARDS_FROM_ROUND };
})(typeof window === 'undefined' ? globalThis : window);
