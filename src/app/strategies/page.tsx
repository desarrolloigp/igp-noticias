import type { Metadata } from "next";
import { DemoNotice } from "@/components/DemoNotice";
import { StrategyCard } from "@/components/StrategyCard";
import { demoStrategy } from "@/data/demo-content";

export const metadata: Metadata = {
  title: "Estrategias",
};

export default function StrategiesPage() {
  return (
    <section className="page-shell container">
      <p className="eyebrow">Contexto y gestión de riesgo</p>
      <h1>Estrategias</h1>
      <p className="page-intro">
        Las fichas futuras separarán contexto, activos y gestión de riesgo. No
        se mostrarán como instrucciones de operación.
      </p>
      <DemoNotice />
      <div className="card-grid content-list">
        <StrategyCard strategy={demoStrategy} />
      </div>
    </section>
  );
}
