import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoNotice } from "@/components/DemoNotice";
import { demoStrategy } from "@/data/demo-content";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: demoStrategy.slug }];
}

export const metadata: Metadata = {
  title: "Detalle de estrategia",
};

export default async function StrategyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug !== demoStrategy.slug) notFound();

  return (
    <article className="page-shell container article-shell">
      <p className="eyebrow">Estrategias · Ejemplo local</p>
      <h1>{demoStrategy.title}</h1>
      <p className="page-intro">{demoStrategy.summary}</p>
      <DemoNotice />
      <div className="article-content">
        <p>{demoStrategy.context}</p>
        <dl className="source-details">
          <div>
            <dt>Activo</dt>
            <dd>{demoStrategy.asset}</dd>
          </div>
          <div>
            <dt>Zona de entrada</dt>
            <dd>No especificada</dd>
          </div>
          <div>
            <dt>Objetivo</dt>
            <dd>No especificado</dd>
          </div>
          <div>
            <dt>Riesgo</dt>
            <dd>No especificado</dd>
          </div>
        </dl>
        <p className="disclaimer">{demoStrategy.disclaimer}</p>
      </div>
      <a className="text-link" href="/strategies/">
        ← Volver a estrategias
      </a>
    </article>
  );
}
