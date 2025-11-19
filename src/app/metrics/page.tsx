// src/app/metrics/page.tsx

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { supabase } from '@/lib/supabase';

type Client = {
  id: string;
  name: string;
};

type SocialAccount = {
  id: string;
  client_id: string;
  platform: string;
  handle: string;
};

type MetricRow = {
  id: string;
  account_id: string;
  metric_date: string;
  followers: number | null;
  reach: number | null;
  impressions: number | null;
  clicks: number | null;
  leads: number | null;
  ad_spend: number | null;
  revenue: number | null;
};

type MetricViewRow = {
  id: string;
  date: string;
  clientName: string;
  platform: string;
  handle: string;
  followers: number | null;
  reach: number | null;
  clicks: number | null;
  leads: number | null;
  ad_spend: number | null;
  revenue: number | null;
};

export const revalidate = 60; // revalida a cada 60s

function formatNumber(value: number | null) {
  if (value == null) return '—';
  return value.toLocaleString('pt-BR');
}

function formatCurrency(value: number | null) {
  if (value == null) return '—';
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

async function getMetricsView(): Promise<MetricViewRow[]> {
  // Busca tudo em paralelo
  const [metricsRes, accountsRes, clientsRes] = await Promise.all([
    supabase.from('social_metrics_daily').select('*'),
    supabase.from('social_accounts').select('*'),
    supabase.from('clients').select('id, name'),
  ]);

  if (metricsRes.error) {
    console.error('Erro ao buscar métricas:', metricsRes.error.message);
    return [];
  }
  if (accountsRes.error) {
    console.error('Erro ao buscar contas:', accountsRes.error.message);
    return [];
  }
  if (clientsRes.error) {
    console.error('Erro ao buscar clientes:', clientsRes.error.message);
    return [];
  }

  const metrics = (metricsRes.data ?? []) as MetricRow[];
  const accounts = (accountsRes.data ?? []) as SocialAccount[];
  const clients = (clientsRes.data ?? []) as Client[];

  if (metrics.length === 0) {
    return [];
  }

  // Índices em memória pra juntar dados
  const accountById = new Map<string, SocialAccount>();
  for (const acc of accounts) {
    accountById.set(acc.id, acc);
  }

  const clientById = new Map<string, Client>();
  for (const client of clients) {
    clientById.set(client.id, client);
  }

  // Monta visão combinada
  const rows: MetricViewRow[] = metrics.map((m) => {
    const account = accountById.get(m.account_id);
    const client =
      account && clientById.get(account.client_id)
        ? clientById.get(account.client_id)
        : null;

    return {
      id: m.id,
      date: m.metric_date,
      clientName: client?.name ?? '—',
      platform: account?.platform ?? '—',
      handle: account?.handle ?? '—',
      followers: m.followers,
      reach: m.reach,
      clicks: m.clicks,
      leads: m.leads,
      ad_spend: m.ad_spend,
      revenue: m.revenue,
    };
  });

  // Ordena por data desc
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));

  return rows;
}

export default async function MetricsPage() {
  const rows = await getMetricsView();

  return (
    <DashboardShell
      title="Métricas detalhadas"
      description="Visão linha a linha das métricas por cliente, conta e dia."
    >
      {rows.length === 0 ? (
        <p className="text-sm text-slate-400">
          Nenhuma métrica cadastrada ainda. Use o Supabase para inserir alguns
          registros em <code className="rounded bg-slate-900 px-1 py-0.5">social_metrics_daily</code>.
        </p>
      ) : (
        <section className="space-y-4">
          <div className="text-xs uppercase tracking-wide text-slate-500">
            {rows.length} registro(s) de métricas
          </div>

          <div className="overflow-auto rounded-2xl border border-slate-800 bg-slate-900/60">
            <table className="min-w-full text-xs md:text-sm">
              <thead className="bg-slate-900/80 text-[0.7rem] uppercase text-slate-400 md:text-xs">
                <tr>
                  <th className="px-3 py-2 text-left">Data</th>
                  <th className="px-3 py-2 text-left">Cliente</th>
                  <th className="px-3 py-2 text-left">Plataforma</th>
                  <th className="px-3 py-2 text-left">Conta</th>
                  <th className="px-3 py-2 text-right">Seguidores</th>
                  <th className="px-3 py-2 text-right">Alcance</th>
                  <th className="px-3 py-2 text-right">Cliques</th>
                  <th className="px-3 py-2 text-right">Leads</th>
                  <th className="px-3 py-2 text-right">Investimento</th>
                  <th className="px-3 py-2 text-right">Faturamento</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-slate-800/80 hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2 text-slate-300">
                      {new Date(row.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-3 py-2 text-slate-50">{row.clientName}</td>
                    <td className="px-3 py-2 text-slate-300">
                      {row.platform}
                    </td>
                    <td className="px-3 py-2 text-slate-300">{row.handle}</td>
                    <td className="px-3 py-2 text-right text-slate-200">
                      {formatNumber(row.followers)}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-200">
                      {formatNumber(row.reach)}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-200">
                      {formatNumber(row.clicks)}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-200">
                      {formatNumber(row.leads)}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-300">
                      {formatCurrency(
                        row.ad_spend != null ? Number(row.ad_spend) : null,
                      )}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-300">
                      {formatCurrency(
                        row.revenue != null ? Number(row.revenue) : null,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </DashboardShell>
  );
}
