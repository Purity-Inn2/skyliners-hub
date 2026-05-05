import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { getPlayer } from "../services/playerService";
import { getContributions, createContribution, updateContribution, deleteContribution } from "../services/contributionService";
import { useAuth } from "../context/AuthContext";

export default function PlayerDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("info");
  const [contributions, setContributions] = useState([]);
  const [contribLoading, setContribLoading] = useState(false);
  const [newContrib, setNewContrib] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    amount: "",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ month: 1, year: 2026, amount: "", description: "" });

  const normalizePosition = (positionValue) => {
    if (!positionValue) return "";
    return String(positionValue).trim().toLowerCase() === "zero"
      ? "Left Wing"
      : positionValue;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const loadContributions = useCallback(async () => {
    setContribLoading(true);
    try {
      const res = await getContributions(id);
      const sorted = res.data.sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return a.month - b.month;
      });
      setContributions(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setContribLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (activeTab === "contributions" && player) {
      loadContributions();
    }
  }, [activeTab, player, loadContributions]);

  const handleCreateContribution = async (e) => {
    e.preventDefault();
    try {
      await createContribution(id, {
        month: Number(newContrib.month),
        year: Number(newContrib.year),
        amount: Number(newContrib.amount),
        description: newContrib.description,
      });
      await loadContributions();
      setNewContrib({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), amount: "", description: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create contribution");
    }
  };

  const handleDelete = async (contribId) => {
    if (!window.confirm("Delete this contribution?")) return;
    try {
      await deleteContribution(contribId);
      await loadContributions();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete contribution");
    }
  };

  const startEdit = (c) => {
    setEditingId(c._id);
    setEditForm({ month: c.month, year: c.year, amount: c.amount, description: c.description });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateContribution(editingId, {
        month: Number(editForm.month),
        year: Number(editForm.year),
        amount: Number(editForm.amount),
        description: editForm.description,
      });
      setEditingId(null);
      await loadContributions();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update contribution");
    }
  };

  const cancelEdit = () => setEditingId(null);

  useEffect(() => {
    getPlayer(id)
      .then((r) => setPlayer(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-primary flex items-center justify-center text-white/40">Loading...</div>;
  if (!player) return <div className="min-h-screen bg-primary flex items-center justify-center text-white/40">Player not found</div>;

  const totalContributions = contributions.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="min-h-screen bg-primary px-6 py-12">
      <div className="max-w-4xl mx-auto">
        <Link to="/players" className="text-glow text-sm hover:underline mb-8 inline-block">
          ← Back to Squad
        </Link>

        <div className="glass-card glow-border overflow-hidden">
          <div className="flex border-b border-white/10">
            <button
              onClick={() => setActiveTab("info")}
              className={`px-6 py-3 text-sm font-semibold transition-colors ${activeTab === "info"
                ? "bg-glow/20 text-white border-b-2 border-glow"
                : "text-white/50 hover:text-white/80"
              }`}
            >
              Info
            </button>
            <button
              onClick={() => setActiveTab("achievements")}
              className={`px-6 py-3 text-sm font-semibold transition-colors ${activeTab === "achievements"
                ? "bg-glow/20 text-white border-b-2 border-glow"
                : "text-white/50 hover:text-white/80"
              }`}
            >
              Achievements
            </button>
            <button
              onClick={() => setActiveTab("contributions")}
              className={`px-6 py-3 text-sm font-semibold transition-colors ${activeTab === "contributions"
                ? "bg-glow/20 text-white border-b-2 border-glow"
                : "text-white/50 hover:text-white/80"
              }`}
            >
              Monthly Contribution
            </button>
          </div>

          {activeTab === "info" && (
            <div className="md:flex">
              <div className="md:w-72 h-80 md:h-auto bg-navy relative flex-shrink-0">
                {player.photo ? (
                  <img src={player.photo} alt={player.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="font-display text-9xl gradient-text opacity-30">{player.name[0]}</span>
                  </div>
                )}
                <div className="absolute bottom-4 left-4 bg-glow/90 text-white font-bold text-2xl w-12 h-12 rounded-full flex items-center justify-center shadow-glow">
                  {player.jerseyNumber}
                </div>
              </div>

              <div className="p-8 flex-1">
                <p className="text-glow uppercase tracking-widest text-xs mb-1">{normalizePosition(player.position)}</p>
                <h1 className="font-display text-5xl gradient-text tracking-wider mb-4">{player.name.toUpperCase()}</h1>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  {player.yearJoined && (
                    <div className="glass-card p-3">
                      <p className="text-white/40 text-xs uppercase">Year Joined</p>
                      <p className="text-white font-semibold">{player.yearJoined}</p>
                    </div>
                  )}
                  {player.dateOfBirth && (
                    <div className="glass-card p-3">
                      <p className="text-white/40 text-xs uppercase">Birthday</p>
                      <p className="text-white font-semibold">
                        {new Date(player.dateOfBirth).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}
                      </p>
                    </div>
                  )}
                </div>

                {player.bio && (
                  <p className="text-white/60 text-sm leading-relaxed mb-6">{player.bio}</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "achievements" && (
            <div className="p-8">
              {player.achievements?.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {player.achievements.map((a, i) => (
                    <span key={i} className="text-sm bg-gold/10 text-gold border border-gold/20 px-4 py-2 rounded-full flex items-center gap-2">
                      🏆 {a}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-center py-12">No achievements recorded yet</p>
              )}
            </div>
          )}

          {activeTab === "contributions" && (
            <div className="p-8">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-2xl gradient-text">Monthly Contributions</h3>
                  <p className="text-white/40 text-sm mt-1">Sorted from oldest to latest</p>
                </div>
                {user && (
                  <div className="text-right">
                    <p className="text-gold text-lg font-semibold">
                      Total: ${totalContributions.toLocaleString()}
                    </p>
                    <p className="text-white/40 text-xs">{contributions.length} entries</p>
                  </div>
                )}
              </div>

              {user && (
                <div className="glass-card p-4 mb-6">
                  <h4 className="text-white font-semibold mb-3">Add New Contribution</h4>
                  <form onSubmit={handleCreateContribution} className="flex flex-wrap gap-3">
                    <select
                      value={newContrib.month}
                      onChange={(e) => setNewContrib({ ...newContrib, month: e.target.value })}
                      className="bg-navy/50 border border-white/20 rounded px-3 py-2 text-sm text-white"
                      required
                    >
                      {monthNames.map((m, i) => (
                        <option key={i} value={i + 1}>{m}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Year"
                      value={newContrib.year}
                      onChange={(e) => setNewContrib({ ...newContrib, year: e.target.value })}
                      className="bg-navy/50 border border-white/20 rounded px-3 py-2 text-sm text-white w-24"
                      min="2020"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Amount ($)"
                      value={newContrib.amount}
                      onChange={(e) => setNewContrib({ ...newContrib, amount: e.target.value })}
                      className="bg-navy/50 border border-white/20 rounded px-3 py-2 text-sm text-white w-32"
                      min="0"
                      step="0.01"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={newContrib.description}
                      onChange={(e) => setNewContrib({ ...newContrib, description: e.target.value })}
                      className="bg-navy/50 border border-white/20 rounded px-3 py-2 text-sm text-white flex-1 min-w-40"
                    />
                    <button
                      type="submit"
                      className="bg-glow hover:bg-glow/80 text-white px-4 py-2 rounded text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      Add
                    </button>
                  </form>
                </div>
              )}

              <div className="overflow-x-auto">
                {contribLoading ? (
                  <div className="text-center py-12 text-white/40">Loading contributions...</div>
                ) : contributions.length > 0 ? (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-white/60 font-semibold">Month</th>
                        <th className="text-left py-3 px-4 text-white/60 font-semibold">Year</th>
                        <th className="text-left py-3 px-4 text-white/60 font-semibold">Amount</th>
                        <th className="text-left py-3 px-4 text-white/60 font-semibold">Description</th>
                        <th className="text-left py-3 px-4 text-white/60 font-semibold">Contributed By</th>
                        {user && <th className="text-left py-3 px-4 text-white/60 font-semibold">Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {contributions.map((c) => (
                        <tr key={c._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          {editingId === c._id ? (
                            <>
                              <td className="py-3 px-4">
                                <select
                                  value={editForm.month}
                                  onChange={(e) => setEditForm({ ...editForm, month: e.target.value })}
                                  className="bg-navy/50 border border-white/20 rounded px-2 py-1 text-sm text-white"
                                >
                                  {monthNames.map((m, i) => (
                                    <option key={i} value={i + 1}>{m}</option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={editForm.year}
                                  onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                                  className="bg-navy/50 border border-white/20 rounded px-2 py-1 text-sm text-white w-20"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={editForm.amount}
                                  onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                                  className="bg-navy/50 border border-white/20 rounded px-2 py-1 text-sm text-white w-24"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="text"
                                  value={editForm.description}
                                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                  className="bg-navy/50 border border-white/20 rounded px-2 py-1 text-sm text-white w-32"
                                />
                              </td>
                              <td className="py-3 px-4">—</td>
                              <td className="py-3 px-4">
                                <button onClick={handleUpdate} className="text-gold hover:text-gold/80 mr-2">Save</button>
                                <button onClick={cancelEdit} className="text-white/50 hover:text-white">Cancel</button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="py-3 px-4 text-white/80">{monthNames[c.month - 1]}</td>
                              <td className="py-3 px-4 text-white/80">{c.year}</td>
                              <td className="py-3 px-4 text-gold font-semibold">${c.amount.toLocaleString()}</td>
                              <td className="py-3 px-4 text-white/60">{c.description || "—"}</td>
                              <td className="py-3 px-4 text-white/60">{c.contributedBy?.name || "—"}</td>
                              {user && (
                                <td className="py-3 px-4">
                                  <button onClick={() => startEdit(c)} className="text-white/50 hover:text-white mr-3">
                                    Edit
                                  </button>
                                  <button onClick={() => handleDelete(c._id)} className="text-red-400 hover:text-red-300">
                                    Delete
                                  </button>
                                </td>
                              )}
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-12 text-white/40">
                    No monthly contributions recorded yet
                    {user && <p className="text-sm mt-2">Add one using the form above</p>}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
