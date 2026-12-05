"use strict";

const quizEdition = {
  title: "Schulaufgabenvorbereitung · BwR 9b",
  quick: [1, 4, 5, 8],
  categories: [
    ["Unternehmensführung", "🧭", "#7333c7", [
      ["Die Unternehmensphilosophie beschreibt Werte und Grundsätze, an denen sich ein Unternehmen orientiert.", ["Richtig", "Falsch"], 0, "Die Werte geben eine Orientierung für Entscheidungen und den Umgang mit Beschäftigten, Kundinnen und Kunden."],
      ["Ein Betrieb wollte 500 Aufträge abschließen und hat 460 geschafft. Die Leitung vergleicht beide Zahlen. Welche Aufgabe erfüllt sie dabei?", ["Planung", "Durchführung", "Kontrolle"], 2, "Der Soll-Ist-Vergleich zeigt, ob das Ziel erreicht wurde."],
      ["Welche Entscheidung ist strategisch?", ["Den Dienstplan für nächste Woche festlegen", "Die Produktion langfristig auf nachhaltige Materialien umstellen", "Einen ausgefallenen Kurier für heute ersetzen", "Die Aufträge für morgen verteilen"], 1, "Die Umstellung legt die langfristige Ausrichtung der Produktion fest."]
    ]],
    ["Aufbauorganisation", "🗂️", "#005cc5", [
      ["Welches Leitungssystem zeigt das Organigramm?", ["Einliniensystem", "Mehrliniensystem", "Stabliniensystem"], 0, "Jede nachgeordnete Stelle hat genau eine direkt vorgesetzte Stelle.", "org"],
      ["Eine Stabsstelle berät die Unternehmensleitung und darf den Mitarbeitenden der Linie eigenständig Weisungen erteilen.", ["Richtig", "Falsch"], 1, "Die Stabsstelle berät. Die Weisungsbefugnis liegt bei den zuständigen Linienstellen."],
      ["Einkauf und Produktionsleitung erteilen einer Mitarbeiterin widersprüchliche Anweisungen. Welcher typische Nachteil des Mehrliniensystems zeigt sich?", ["Fehlende fachliche Spezialisierung", "Lange Dienstwege über mehrere Hierarchieebenen", "Ausschließlich beratende Vorgesetzte", "Kompetenzkonflikte durch widersprüchliche Weisungen"], 3, "Mehrere weisungsbefugte Stellen können unterschiedliche Anweisungen geben.", "multi"]
    ]],
    ["Personalführung", "👥", "#ba247e", [
      ["Die Chefin entscheidet allein, gibt dem Team genaue Anweisungen und kontrolliert die Ausführung. Welcher Führungsstil liegt vor?", ["Kooperativ", "Autoritativ"], 1, "Die Entscheidungs- und Weisungsbefugnis liegt allein bei der Chefin."],
      ["Ein Mitarbeiter organisiert eine Betriebsbesichtigung eigenständig. Er erhält die Entscheidungsbefugnisse und trägt die Verantwortung. Welche Führungstechnik ist das?", ["Management by Exception", "Management by Objectives", "Management by Delegation"], 2, "Die Führungskraft überträgt die Aufgabe samt Befugnissen und Verantwortung."],
      ["Ordnet die beiden Führungstechniken zu.", ["Objectives / Exception", "Exception / Objectives", "Delegation / Objectives", "Objectives / Delegation"], 0, "Die gemeinsame Zielvereinbarung steht für Management by Objectives. Das Eingreifen im Ausnahmefall steht für Management by Exception.", "cases"]
    ]],
    ["Unternehmerlohn", "🪙", "#a56004", [
      ["Der Unternehmerlohn soll die Arbeitsleistung der Inhaberin eines Einzelunternehmens vergüten.", ["Richtig", "Falsch"], 0, "Er ist der Teil des angestrebten Gewinns, der ihre eigene Arbeit entlohnen soll."],
      ["Die Inhaberin arbeitet Vollzeit im Betrieb. Welcher Vergleich hilft ihr, einen angemessenen Unternehmerlohn anzusetzen?", ["Die Höhe der betrieblichen Bankzinsen", "Der Umsatz des letzten Monats", "Der Wert des eingesetzten Eigenkapitals", "Das Gehalt für eine vergleichbare Tätigkeit mit ähnlicher Verantwortung"], 3, "Ein vergleichbares Gehalt bietet einen Anhaltspunkt für den Wert ihrer Arbeitsleistung."],
      ["Ein Unternehmer plant jährlich 48.000,00 € Unternehmerlohn, 4.000,00 € Eigenkapitalverzinsung und 6.000,00 € Risikoprämie ein. Welchen Gewinn sollen seine Verkaufspreise ermöglichen?", ["48.000,00 €", "58.000,00 €", "54.000,00 €", "52.000,00 €"], 1, "48.000,00 € + 4.000,00 € + 6.000,00 € = 58.000,00 €."]
    ]],
    ["Privatkonto", "👛", "#00847c", [
      ["Die Inhaberin zahlt privates Geld auf das Geschäftsbankkonto ein. Auf welcher Seite von 3001 P steht die Einlage?", ["Soll", "Haben"], 1, "Privateinlagen werden auf dem Privatkonto im Haben erfasst."],
      ["Die Inhaberin bezahlt die Schultasche für ihr Kind mit 178,50 € aus der Firmenkasse. Wählt den richtigen Buchungssatz aus.", [
        [["2880 KA", "178,50 €", "3001 P", "178,50 €"]], [["6800 BMK", "178,50 €", "2880 KA", "178,50 €"]],
        [["3001 P", "178,50 €", "2880 KA", "178,50 €"]], [["3001 P", "178,50 €", "2800 BK", "178,50 €"]]
      ], 2, "Der private Kauf ist eine Entnahme in Höhe des gesamten Kassenabgangs."],
      ["Wie wird 3001 P über 3000 EK abgeschlossen?", [
        [["3000 EK", "5.000,00 €", "3001 P", "5.000,00 €"]], [["3001 P", "5.000,00 €", "3000 EK", "5.000,00 €"]],
        [["3000 EK", "9.000,00 €", "3001 P", "9.000,00 €"]], [["3001 P", "9.000,00 €", "3000 EK", "9.000,00 €"]]
      ], 0, "Der Saldo von 5.000,00 € steht im Haben von 3001 P. Die Soll- und Habensumme betragen jeweils 7.000,00 €.", "private"]
    ]],
    ["Sachanlagen und Anschaffungskosten", "⚙️", "#ba4b0d", [
      ["Welche Unterlage zeigt für eine bestimmte Maschine die Anschaffungskosten, die bisherigen Abschreibungen und den Restbuchwert?", ["Kontoauszug", "Lieferschein", "Anlagenkarte", "Kassenbericht"], 2, "Die Anlagenkarte zeigt die Anschaffung und die Wertentwicklung dieses einzelnen Anlageguts."],
      ["Eine Maschine kostet laut Liste 18.000,00 € netto. Der Anbieter gewährt 10 % Rabatt und berechnet 600,00 € netto für die Lieferung. Wie hoch sind die Anschaffungskosten?", ["16.200,00 €", "18.600,00 €", "16.740,00 €", "16.800,00 €"], 3, "18.000,00 € − 1.800,00 € + 600,00 € = 16.800,00 €."],
      ["Die Eingangsrechnung ist noch offen. Welche Konten stehen im Soll?", ["0870 BGA und 4800 UST", "0870 BGA und 2600 VORST", "4400 VE und 2600 VORST", "0890 GWG und 2600 VORST"], 1, "Je Schreibtisch betragen die Anschaffungskosten 1.020,00 €. Die Büromöbel werden auf 0870 BGA erfasst. Die Vorsteuer wird getrennt gebucht.", "desks", [["0870 BGA", "3.060,00 €"], ["2600 VORST", "581,40 €", "4400 VE", "3.641,40 €"]]]
    ]],
    ["Immobilienkauf", "🏢", "#147b43", [
      ["Beim Kauf eines bebauten Grundstücks werden Grundstückswert und Gebäudewert auf getrennten Konten erfasst.", ["Richtig", "Falsch"], 0, "Der Grundstückswert steht auf 0500 GR, der Gebäudewert auf 0530 BVG."],
      ["Ein Betrieb erfasst den Kauf eines Grundstücks samt Gebäude direkt bei der Banküberweisung. Welches Konto steht im Haben?", ["2800 BK", "4400 VE", "4830 VFA", "2880 KA"], 0, "Durch die Überweisung nimmt das Guthaben auf dem Geschäftsbankkonto ab."],
      ["Der Steuerbescheid liegt vor. Die Steuer ist noch offen. Welche Beträge werden den beiden Anlagekonten zugeordnet?", ["Grundstück 8.750,00 € · Gebäude 8.750,00 €", "Grundstück 10.500,00 € · Gebäude 7.000,00 €", "Grundstück 17.500,00 € · Gebäude 0,00 €", "Grundstück 7.000,00 € · Gebäude 10.500,00 €"], 3, "Auf jeden Kaufpreisanteil werden 3,5 % berechnet. Die offene Steuer ergibt zusammen 17.500,00 €.", "tax", [["0500 GR", "7.000,00 €"], ["0530 BVG", "10.500,00 €", "4830 VFA", "17.500,00 €"]]]
    ]],
    ["GWG und Büromaterial", "🗃️", "#bf3256", [
      ["Ein Betrieb kauft Kopierpapier für 270,00 € netto. Auf welches Konto gehört der Nettobetrag?", ["0890 GWG", "6800 BMK", "0860 BM"], 1, "Kopierpapier ist Verbrauchsmaterial und wird beim Kauf als Aufwand erfasst."],
      ["Ein Schreibtisch wurde mit 450,00 € auf 0890 GWG erfasst. Wählt den Buchungssatz für die Sofortabschreibung am Jahresende aus.", [
        [["6520 ABSA", "450,00 €", "0890 GWG", "450,00 €"]], [["0890 GWG", "450,00 €", "6540 ABGWG", "450,00 €"]],
        [["6540 ABGWG", "450,00 €", "0890 GWG", "450,00 €"]], [["6540 ABGWG", "450,00 €", "4400 VE", "450,00 €"]]
      ], 2, "Die Abschreibung ist Aufwand auf 6540 ABGWG und mindert den Bestand auf 0890 GWG um den vollen Nettobetrag."],
      ["Alle Geräte sind selbstständig nutzbar. Wie werden die Nettobeträge laut Eingangsrechnung zugeordnet?", ["0890 GWG 1.950,00 € · 0860 BM 2.200,00 €", "0890 GWG 4.150,00 €", "0860 BM 4.150,00 €", "0860 BM 1.950,00 € · 0890 GWG 2.200,00 €"], 0, "Für die Zuordnung zählt der Nettowert pro Gerät. Die Tablets fallen unter GWG, die Laptops unter Büromaschinen.", "devices", [["0890 GWG", "1.950,00 €"], ["0860 BM", "2.200,00 €"], ["2600 VORST", "788,50 €", "4400 VE", "4.938,50 €"]]]
    ]],
    ["Wertminderung und lineare Abschreibung", "📉", "#4d46ba", [
      ["Eine ältere Maschine funktioniert einwandfrei. Neuere Modelle produzieren schneller und brauchen weniger Strom. Warum verliert die ältere Maschine an Wert?", ["Natürlicher Verschleiß", "Technische Neuerung", "Außergewöhnlicher Schaden"], 1, "Die technische Weiterentwicklung senkt den wirtschaftlichen Wert der älteren Maschine."],
      ["Wie hoch war der Restbuchwert der Maschine am 31.12.2024?", ["18.000,00 €", "24.000,00 €", "36.000,00 €", "30.000,00 €"], 3, "Zum Restbuchwert am 31.12.2025 werden 6.000,00 € Abschreibung für 2025 addiert.", "asset"],
      ["Ein Lieferwagen für 36.000,00 € wird im September angeschafft und sofort genutzt. Nutzungsdauer: sechs Jahre. Wie lautet die Abschreibungsbuchung am 31.12. des Anschaffungsjahres?", [
        [["6520 ABSA", "1.500,00 €", "0840 FP", "1.500,00 €"]], [["6520 ABSA", "2.000,00 €", "0840 FP", "2.000,00 €"]],
        [["0840 FP", "2.000,00 €", "6520 ABSA", "2.000,00 €"]], [["6520 ABSA", "6.000,00 €", "0840 FP", "6.000,00 €"]]
      ], 1, "36.000,00 € ÷ 6 = 6.000,00 € pro Jahr. September bis Dezember zählen mit. 6.000,00 € × 4/12 = 2.000,00 €.", null, null, "months"]
    ]]
  ]
};
