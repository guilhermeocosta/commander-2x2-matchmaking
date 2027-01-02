import { Calendar, Trophy, Equal, Info, Gift, Ticket } from "lucide-react";

import { POINTS } from "@/core/leaderboard";

interface ScoringExplanationProps {
  // Events to attend to reach the season's goal (meta). Absent for seasons without one.
  goalEvents?: number;
}

// Full class names so Tailwind can find them.
const rules = [
  {
    icon: Calendar,
    points: POINTS.attendance,
    label: "Participação",
    bg: "bg-primary/10",
    text: "text-primary",
  },
  { icon: Trophy, points: POINTS.win, label: "Vitória", bg: "bg-success/10", text: "text-success" },
  { icon: Equal, points: POINTS.draw, label: "Empate", bg: "bg-info/10", text: "text-info" },
];

export function ScoringExplanation({ goalEvents }: ScoringExplanationProps) {
  return (
    <div className="not-prose">
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body">
          <h3 className="card-title text-primary gap-2">
            <Info size={24} />
            Como funciona a pontuação?
          </h3>

          <p className="text-base-content/80 mb-4">
            A cada evento que você participa, inclusive os de Pre-Cons, você acumula pontos para o
            ranking da temporada. O ranking classifica os 4 melhores jogadores para a final, no
            último evento da temporada, e os campeões são os dois que mais vencem na final.
          </p>

          <div className="grid grid-cols-3 gap-4">
            {rules.map((rule) => (
              <div
                key={rule.label}
                className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-base-100 rounded-lg"
              >
                <div className={[rule.bg, "p-3 rounded-full"].join(" ")}>
                  <rule.icon size={24} className={rule.text} />
                </div>
                <div className="text-center md:text-left">
                  <div className={["text-2xl font-bold", rule.text].join(" ")}>+{rule.points}</div>
                  <div className="text-sm text-base-content/70">{rule.label}</div>
                </div>
              </div>
            ))}
          </div>

          {goalEvents && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="flex items-start gap-3 p-4 bg-base-100 rounded-lg">
                <div className="bg-warning/10 p-3 rounded-full">
                  <Gift size={24} className="text-warning" />
                </div>
                <div>
                  <div className="font-bold">Meta: {goalEvents} eventos</div>
                  <p className="text-sm text-base-content/70">
                    Quem participar de {goalEvents} eventos no semestre ganha um brinde garantido.{" "}
                    <span className="badge badge-outline badge-sm">brinde a definir</span>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-base-100 rounded-lg">
                <div className="bg-secondary/10 p-3 rounded-full">
                  <Ticket size={24} className="text-secondary" />
                </div>
                <div>
                  <div className="font-bold">Sorteio: 1 participação = 1 bilhete</div>
                  <p className="text-sm text-base-content/70">
                    No dia da final, quem não bateu a meta nem está no Top 4 concorre a um sorteio.
                    Só leva quem estiver presente.
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="text-sm text-base-content/70 mt-4">
            Desempate: mais eventos e, depois, aproveitamento (vitórias ÷ partidas). Mais detalhes
            nas{" "}
            <a href="#perguntas-frequentes" className="link link-primary">
              perguntas frequentes
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
