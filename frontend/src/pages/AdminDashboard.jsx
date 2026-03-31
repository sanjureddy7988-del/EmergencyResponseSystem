import { useState, useEffect } from 'react';
import api from '../services/api';
import { Ambulance, Flame, ShieldAlert, Activity, CheckCircle, RefreshCw, Layers } from 'lucide-react';

const AdminDashboard = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get('/emergency/all');
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch requests', err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/emergency/${id}/status`, { status });
            fetchRequests();
        } catch (err) {
            console.error('Failed to update status', err);
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'AMBULANCE': return <Ambulance size={20} className="text-blue-500" />;
            case 'FIRE': return <Flame size={20} className="text-orange-500" />;
            case 'POLICE': return <ShieldAlert size={20} className="text-purple-500" />;
            default: return <Activity size={20} className="text-slate-500" />;
        }
    };

    return (
        <div className="max-w-6xl mx-auto pb-10">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
                        <Layers className="text-red-600" size={32} />
                        Admin Command Center
                    </h2>
                    <p className="text-slate-500 mt-1">Manage and track all live emergency requests</p>
                </div>
                <button 
                    onClick={fetchRequests} 
                    className="flex items-center gap-2 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-50 transition-all font-medium"
                    disabled={loading}
                >
                    <RefreshCw size={18} className={loading ? "animate-spin text-red-500" : ""} />
                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="py-4 px-6 text-slate-500 font-semibold tracking-wide text-sm uppercase">Type</th>
                                <th className="py-4 px-6 text-slate-500 font-semibold tracking-wide text-sm uppercase">User</th>
                                <th className="py-4 px-6 text-slate-500 font-semibold tracking-wide text-sm uppercase">Location</th>
                                <th className="py-4 px-6 text-slate-500 font-semibold tracking-wide text-sm uppercase">Time</th>
                                <th className="py-4 px-6 text-slate-500 font-semibold tracking-wide text-sm uppercase text-center">Status</th>
                                <th className="py-4 px-6 text-slate-500 font-semibold tracking-wide text-sm uppercase text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req.id} className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50/50 transition-colors">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-slate-100 p-2 rounded-lg shrink-0">
                                                {getTypeIcon(req.type)}
                                            </div>
                                            <span className="font-bold text-slate-700">{req.type}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex flex-col">
                                            <span className="font-medium text-slate-800">{req.userName}</span>
                                            <span className="text-xs text-slate-400">ID: {req.userId}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-slate-600 max-w-[200px] truncate" title={req.location}>
                                        {req.location}
                                    </td>
                                    <td className="py-4 px-6 text-slate-500 text-sm">
                                        {new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} 
                                        <br/>
                                        <span className="text-xs">{new Date(req.timestamp).toLocaleDateString()}</span>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                            req.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                            req.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {req.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <div className="flex gap-2 justify-end">
                                            {req.status === 'PENDING' && (
                                                <button 
                                                    onClick={() => updateStatus(req.id, 'ACCEPTED')}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm transition-colors active:scale-95 flex items-center gap-1"
                                                >
                                                    <CheckCircle size={16} /> Accept
                                                </button>
                                            )}
                                            {req.status === 'ACCEPTED' && (
                                                <button 
                                                    onClick={() => updateStatus(req.id, 'COMPLETED')}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm transition-colors active:scale-95 flex items-center gap-1"
                                                >
                                                    <CheckCircle size={16} /> Complete
                                                </button>
                                            )}
                                            {req.status === 'COMPLETED' && (
                                                <span className="text-slate-400 text-sm font-semibold flex flex-col justify-center items-center h-full">Done</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            
                            {requests.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400">
                                        <Activity size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="text-lg">No emergency requests found</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
