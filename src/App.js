import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API_BASE = '/api';

function App() {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ deptno: '', dname: '', loc: '' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchDepts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/dept`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setDepts(data);
    } catch (err) {
      setError(err.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepts();
  }, [fetchDepts]);

  const openAddModal = () => {
    setEditingDept(null);
    setFormData({ deptno: '', dname: '', loc: '' });
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      deptno: String(dept.DEPTNO),
      dname: dept.DNAME || '',
      loc: dept.LOC || ''
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingDept(null);
    setFormData({ deptno: '', dname: '', loc: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const url = editingDept
        ? `${API_BASE}/dept/${editingDept.DEPTNO}`
        : `${API_BASE}/dept`;
      const options = {
        method: editingDept ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: editingDept
          ? JSON.stringify({ dname: formData.dname, loc: formData.loc })
          : JSON.stringify(formData)
      };
      const res = await fetch(url, options);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || res.statusText);
      closeModal();
      await fetchDepts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (deptno) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/dept/${deptno}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || res.statusText);
      setDeleteConfirm(null);
      await fetchDepts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Gestion des Départements</h1>
        <p className="subtitle">Table DEPT — Oracle Database</p>
      </header>

      <main className="app-main">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="toolbar">
          <button className="btn btn-primary" onClick={openAddModal}>
            + Nouveau département
          </button>
          <button className="btn btn-secondary" onClick={fetchDepts} disabled={loading}>
            Rafraîchir
          </button>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="loading">Chargement…</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Nom</th>
                  <th>Localisation</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {depts.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty">Aucun département</td>
                  </tr>
                ) : (
                  depts.map((d) => (
                    <tr key={d.DEPTNO}>
                      <td>{d.DEPTNO}</td>
                      <td>{d.DNAME}</td>
                      <td>{d.LOC}</td>
                      <td className="col-actions">
                        <button
                          className="btn-icon btn-edit"
                          onClick={() => openEditModal(d)}
                          title="Modifier"
                        >
                          ✎
                        </button>
                        <button
                          className="btn-icon btn-delete"
                          onClick={() => setDeleteConfirm(d)}
                          title="Supprimer"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingDept ? 'Modifier' : 'Nouveau'} département</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>N° département</label>
                <input
                  type="number"
                  value={formData.deptno}
                  onChange={(e) => setFormData({ ...formData, deptno: e.target.value })}
                  required
                  disabled={!!editingDept}
                  min="1"
                  max="99"
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  value={formData.dname}
                  onChange={(e) => setFormData({ ...formData, dname: e.target.value })}
                  required
                  maxLength="14"
                  placeholder="Ex: SALES"
                />
              </div>
              <div className="form-group">
                <label>Localisation</label>
                <input
                  type="text"
                  value={formData.loc}
                  onChange={(e) => setFormData({ ...formData, loc: e.target.value })}
                  required
                  maxLength="13"
                  placeholder="Ex: NEW YORK"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={closeModal}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Envoi…' : 'OK'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal modal-confirm" onClick={(e) => e.stopPropagation()}>
            <h2>Confirmer la suppression</h2>
            <p>
              Supprimer le département <strong>{deleteConfirm.DNAME}</strong> (n° {deleteConfirm.DEPTNO}) ?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDeleteConfirm(null)}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDelete(deleteConfirm.DEPTNO)}
                disabled={submitting}
              >
                {submitting ? 'Suppression…' : 'OK — Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
