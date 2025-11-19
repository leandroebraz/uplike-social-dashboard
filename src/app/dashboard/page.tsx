// src/app/dashboard/page.tsx

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { supabase } from '@/lib/supabase';

type MetricRow = {
  followers: number | null;
  reach: number | null;
  impressions: number | null;
  clicks: number | null;
  leads: number | null;
  ad_spend: number | null;
  revenue: number | null;
};

type KpiSummary = {
  followers: number;
  reach: number;
  clicks: number;
  leads: number;
  ad_spend: number;
  revenue: number;
};

export const revalidate = 60; // revalida a cada 60s

function formatNumber(value: number) {
  return value.toLocaleString('pt-BR');
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

async function getKpiSummary(): Promise<KpiSummary | null> {
  const { data, error } = await supabase
    .from('social_metrics_daily')
    .select('followers, reach, impressions, clicks, leads, ad_spend, revenue');

  if (error) {
    console.error('Erro ao buscar métricas diárias:', error.message);
    return null;
  }

  const rows = (data ?? []) as MetricRow[];

  if (rows.length === 0) {
    return null;
  }

  const initial: KpiSummary = {
    followers: 0,
    reach: 0,
    clicks: 0,
    leads: 0,
    ad_spend: 0,
    revenue: 0,
  };

  const totals = rows.reduce((acc, row) => {
    acc.followers += row.followers ?? 0;
    acc.reach += row.reach ?? 0;
    acc.clicks += row.clicks ?? 0;
    acc.leads += row.leads ?? 0;
    acc.ad_spend += Number(row.ad_spend ?? 0);
    acc.revenue += Number(row.revenue ?? 0);
    return acc;
  }, initial);

  return totals;
}

export default async function DashboardPage() {
  const summary = await getKpiSummary();

  const kpiCards = [
    {
      label: 'Seguidores (total)',
      value: summary ? formatNumber(summary.followers) : '—',
      helper: summary ? 'Soma de todas as contas cadastradas.' : 'Cadastre métricas para ver os dados aqui.',
    },
    {
      label: 'Alcance (total)',
      value: summary ? formatNumber(summary.reach) : '—',
      helper: summary ? 'Total de alcance em todos os dias e contas.' : '',
    },
    {
      label: 'Cliques (total)',
      value: summary ? formatNumber(summary.clicks) : '—',
      helper: '',
    },
    {
      label: 'Leads gerados (total)',
      value: summary ? formatNumber(summary.leads) : '—',
      helper: '',
    },
    {
      label: 'Investimento em anúncios',
      value: summary ? formatCurrency(summary.ad_spend) : '—',
      helper: '',
    },
    {
      label: 'Faturamento atribuído',
      value: summary ? formatCurrency(summary.revenue) : '—',
      helper: '',
    },
  ];

  return (
    <DashboardShell
      title="Uplike – Social Performance"
      description="Resumo consolidado dos resultados de redes sociais e tráfego pago."
    >
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {card.label}
            </p>
            <p className="mt-3 text-2xl font-semibold">{card.value}</p>
            {card.helper && (
              <p className="mt-1 text-xs text-slate-400">{card.helper}</p>
            )}
          </div>
        ))}
      </section>
    </DashboardShell>
  );
}
