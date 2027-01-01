// Textes du jeu ajoutés avec les niveaux progressifs. Une ligne par langue.
const motsJeu={
fr:"Au regard seul, sans notes|Regarde aussi lignes et colonnes|Les notes deviennent utiles|Notes et techniques avancées|La difficulté monte doucement avec toi.|Autre niveau|Astuce : un appui long sur un chiffre écrit une note.|Prêt",
en:"By eye alone, no notes|Check rows and columns too|Notes become useful|Notes and advanced techniques|Difficulty rises gently with you.|Another level|Tip: press and hold a digit to write a note.|Ready",
es:"Solo con la vista, sin notas|Mira también filas y columnas|Las notas empiezan a ser útiles|Notas y técnicas avanzadas|La dificultad sube poco a poco contigo.|Otro nivel|Consejo: mantén pulsada una cifra para anotarla.|Listo",
it:"Solo a occhio, senza note|Guarda anche righe e colonne|Le note diventano utili|Note e tecniche avanzate|La difficoltà cresce piano con te.|Altro livello|Consiglio: tieni premuta una cifra per annotarla.|Pronto",
de:"Nur mit den Augen, ohne Notizen|Schau auch auf Zeilen und Spalten|Notizen werden nützlich|Notizen und schwierige Techniken|Die Schwierigkeit wächst langsam mit dir.|Andere Stufe|Tipp: Halte eine Zahl gedrückt, um sie zu notieren.|Bereit",
pt:"Só com os olhos, sem notas|Vê também linhas e colunas|As notas tornam-se úteis|Notas e técnicas avançadas|A dificuldade sobe devagar contigo.|Outro nível|Dica: mantém premido um número para o anotar.|Pronto",
ru:"Только глазами, без заметок|Смотри и на строки, и на столбцы|Заметки становятся полезны|Заметки и сложные приёмы|Сложность растёт постепенно вместе с тобой.|Другой уровень|Совет: удерживай цифру, чтобы записать заметку.|Готово"
}
const motJeu=i=>(motsJeu[db.lang]||motsJeu.fr).split('|')[i]
