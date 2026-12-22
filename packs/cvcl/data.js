// Castlevania Checklists: the games the app doesn't play, as lists to tick by hand. GPL-3.0-or-later.
// Written by hand from general knowledge of the games (names as the English releases give them); nothing is copied
// from the games or from wikis. Each section's key starts the tick keys (key + number), saved per game.
(function () {
'use strict';
window.CVCL = {
  GAMES: {
    1: { title: 'Castlevania: Lament of Innocence', short: 'Lament of Innocence', sections: [
      { name: 'Areas', key: 'a', items: ['Anti-Soul Mysteries Lab', 'House of Sacred Remains', 'Garden Forgotten by Time',
        'Dark Palace of Waterfalls', 'Ghostly Theater', 'Pagoda of the Misty Moon', 'Prison of Eternal Torture'] },
      { name: 'Bosses', key: 'b', items: ['Undead Parasite', 'Flame Elemental', 'Golem', 'Joachim Armster', 'Medusa',
        'Succubus', 'Forgotten One', 'Walter Bernhard', 'Death'] },
      { name: 'The end', key: 'e', items: ['Story cleared as Leon', 'Joachim Mode cleared'] }] },
    2: { title: 'Castlevania: Curse of Darkness', short: 'Curse of Darkness', sections: [
      { name: 'Innocent Devils', key: 'd', items: ['Fairy type', 'Battle type', 'Bird type', 'Mage type', 'Devil type', 'Pumpkin type'] },
      { name: 'The end', key: 'e', items: ['Isaac beaten', 'Story cleared as Hector', 'Trevor Mode cleared'] }],
      note: 'Only the Innocent Devil types and the end are listed for now: the areas and bosses are not written yet.' },
    3: { title: 'Castlevania Judgment', short: 'Judgment', sections: [
      { name: 'Story cleared with', key: 'c', items: ['Simon Belmont', 'Trevor Belmont', 'Sypha Belnades', 'Grant Danasty',
        'Alucard', 'Maria Renard', 'Eric Lecarde', 'Shanoa', 'Carmilla', 'Cornell', 'Golem', 'Death', 'Rosa', 'Dracula', 'Aeon'] }] },
    4: { title: 'Castlevania: The Adventure ReBirth', short: 'ReBirth', sections: [
      { name: 'Stages cleared', key: 's', items: ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5', 'Stage 6'] },
      { name: 'The end', key: 'e', items: ['Dracula beaten'] }] },
    5: { title: 'Castlevania: Lords of Shadow', short: 'Lords of Shadow', sections: [
      { name: 'The Lords of Shadow', key: 'l', items: ['Cornell, Lord of the Lycans', 'Carmilla, Lord of the Vampires',
        'Zobek, Lord of the Dead'] },
      { name: 'The end', key: 'e', items: ['Satan beaten', 'Reverie (the downloadable chapters)', 'Resurrection (the downloadable chapters)'] }] },
    6: { title: 'Castlevania: Harmony of Despair', short: 'Harmony of Despair', sections: [
      { name: 'Chapters cleared', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6'] },
      { name: 'Played as', key: 'p', items: ['Alucard', 'Soma Cruz', 'Jonathan Morris', 'Charlotte Aulin', 'Shanoa'] }],
      note: 'The five characters you start with; the downloadable chapters and characters are not listed.' },
    7: { title: 'Castlevania: Lords of Shadow \u2013 Mirror of Fate', short: 'Mirror of Fate', sections: [
      { name: 'Acts', key: 'a', items: ['Prologue (Gabriel)', 'Act 1 (Simon Belmont)', 'Act 2 (Alucard)', 'Act 3 (Trevor Belmont)'] },
      { name: 'The end', key: 'e', items: ['Dracula beaten'] }] },
    8: { title: 'Castlevania: Lords of Shadow 2', short: 'Lords of Shadow 2', sections: [
      { name: 'The end', key: 'e', items: ['Story cleared', 'Revelations (the downloadable chapter)'] }],
      note: 'Only the end is listed for now: the chapters and bosses are not written yet.' }
  }
};
})();
