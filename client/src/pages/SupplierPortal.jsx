import React, { useEffect, useState } from 'react';
import { Download, PackagePlus } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function SupplierPortal() {
  const [data, setData] = useState(null);
  const [hospitalId, setHospitalId] = useState(1);
  const [onlyLow, setOnlyLow] = useState(false);

  const load = () => apiFetch('/portal/supplier/inventory').then(setData);
  useEffect(() => { load(); }, []);

  const restock = async (item, addQty) => {
    await apiFetch(`/portal/supplier/inventory/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity: item.quantity + addQty }),
    });
    load();
  };

  if (!data) return <div className="container section">Cargando portal de proveedores...</div>;

  const list = data.inventory.filter((i) => i.hospital_id === hospitalId);
  const visible = onlyLow ? list.filter((i) => i.quantity < i.min_stock) : list;
  const activeHosp = data.hospitals.find((h) => h.id === hospitalId);

  const exportCsv = () => {
    const need = list.filter((i) => i.quantity < i.min_stock);
    const rows = [
      ['Hospital', 'Artículo', 'Categoría', 'Existencia', 'Mínimo', 'Pedido Sugerido', 'Unidad'].join(','),
      ...need.map((i) => [
        activeHosp?.name, i.item, i.category, i.quantity, i.min_stock, Math.max(0, i.min_stock * 2 - i.quantity), i.unit
      ].map((v) => `"${v}"`).join(',')),
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows], { type: 'text/csv;charset=utf-8' }));
    a.download = `orden-surtido-${activeHosp?.slug || 'valmont'}.csv`;
    a.click();
  };

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <span className="badge badge-gold">PORTAL DE PROVEEDORES · CADENA DE SUMINISTRO</span>
          <h1 style={{ margin: '0.35rem 0 0' }}>Inventario por Hospital</h1>
        </div>
        <button type="button" className="btn btn-primary" onClick={exportCsv}>
          <Download size={16} /> Exportar Orden de Surtido (CSV)
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
        {data.hospitals.map((h) => (
          <button
            key={h.id}
            type="button"
            className={`btn btn-sm ${h.id === hospitalId ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setHospitalId(h.id)}
          >
            {h.zone}
          </button>
        ))}
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="card"><div style={{ fontSize: '0.82rem', color: '#64748B' }}>Insumos monitoreados</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{list.length}</div></div>
        <div className="card"><div style={{ fontSize: '0.82rem', color: '#64748B' }}>Por reabastecer</div><div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#B45309' }}>{list.filter((i) => i.quantity < i.min_stock).length}</div></div>
        <div className="card"><div style={{ fontSize: '0.82rem', color: '#64748B' }}>Agotados</div><div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#B91C1C' }}>{list.filter((i) => i.quantity <= 0).length}</div></div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.18rem' }}>{activeHosp?.name}</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} /> Solo stock bajo / agotado
          </label>
        </div>

        <div className="table-wrap">
          <table className="valmont-table">
            <thead>
              <tr><th>Artículo</th><th>Categoría</th><th>Existencia</th><th>Nivel</th><th>Estatus</th><th>Surtir</th></tr>
            </thead>
            <tbody>
              {visible.map((i) => {
                const pct = Math.min(100, Math.round((i.quantity / (i.min_stock * 2)) * 100));
                const status = i.quantity <= 0 ? ['Agotado', 'badge-danger', '#B91C1C']
                  : i.quantity < i.min_stock ? ['Reabastecer', 'badge-danger', '#B91C1C']
                  : i.quantity < i.min_stock * 1.4 ? ['Stock medio', 'badge-warn', '#D97706']
                  : ['Óptimo', 'badge-ok', '#15803D'];
                const suggested = Math.max(10, i.min_stock * 2 - i.quantity);
                return (
                  <tr key={i.id}>
                    <td><strong>{i.item}</strong></td>
                    <td>{i.category}</td>
                    <td>{i.quantity} {i.unit} <div style={{ fontSize: '0.74rem', color: '#64748B' }}>mín. {i.min_stock}</div></td>
                    <td><div className="stock-bar"><div style={{ width: `${pct}%`, background: status[2] }} /></div></td>
                    <td><span className={`badge ${status[1]}`}>{status[0]}</span></td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => restock(i, suggested)}>
                        <PackagePlus size={14} /> +{suggested}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
