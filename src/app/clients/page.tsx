// src/app/clients/page.tsx

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { supabase } from '@/lib/supabase';

type Client = {
  id: string;
  name: string;
  segment: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  instagram_handle: string | null;
  created_at: string;
};

export const revalidate = 60; // revalida a cada 60s (SSG + revalidate)

async function getClients(): Promise<Client[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Erro ao buscar clients:', error.message);
    return [];
  }

  return data ?? [];
}

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <DashboardShell
      title="Clientes Uplike"
      description="Lista de clientes da consultoria para acompanhar KPIs."
    >
      {clients.length === 0 ? (
        <p className="text-sm text-slate-400">
          Nenhum cliente cadastrado ainda.
        </p>
      ) : (
        <section className="space-y-4">
          <div className="text-xs uppercase tracking-wide text-slate-500">
            {clients.length} cliente(s) cadastrado(s)
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-900/80 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-left">Nome</th>
                  <th className="px-4 py-3 text-left">Segmento</th>
                  <th className="px-4 py-3 text-left">Contato</th>
                  <th className="px-4 py-3 text-left">Instagram</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr
                    key={client.id}
                    className="border-t border-slate-800/80 hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-medium text-slate-50">
                      {client.name}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {client.segment || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      <div className="flex flex-col">
                        <span>{client.contact_name || '-'}</span>
                        <span className="text-xs text-slate-400">
                          {client.contact_email || client.contact_phone || ''}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {client.instagram_handle || '-'}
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
