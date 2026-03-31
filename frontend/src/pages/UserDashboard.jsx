import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Ambulance, Flame, ShieldAlert, Activity, Clock, MapPin, Bot, AlertCircle } from 'lucide-react';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const [requests, setRequests] = useState([]);
    const [formData, setFormData] = useState({ type: 'AMBULANCE', location: '' });
    const [loading, setLoading] = useState(false);

    // AI Feature state
    const [aiDescription, setAiDescription] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [aiResult, setAiResult] = useState(null);

    useEffect(() => {
        fetchRequests();
    }, [user.id]);

    const fetchRequests = async () => {
        try {
            const res = await api.get(`/emergency/user/${user.id}`);
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch requests', err);
        }
    };

    const handleAiAnalyze = async () => {
        if (!aiDescription.trim()) return;
        setAiLoading(true);
        setAiResult(null);
        try {
            const res = await api.post('/ai/analyze', { description: aiDescription });
            setAiResult(res.data);
            if (res.data.type) {
                setFormData(prev => ({ ...prev, type: res.data.type }));
            }
        } catch (err) {
            console.error('AI Analysis failed', err);
            setAiResult({ advice: 'AI service unavailable right now. Please manually select the emergency type.' });
        } finally {
            setAiLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/emergency', { ...formData, userId: user.id });
            setFormData({ type: 'AMBULANCE', location: '' });
            setAiDescription('');
            setAiResult(null);
            fetchRequests();
        } catch (err) {
            console.error('Failed to create request', err);
        } finally {
            setLoading(false);
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'AMBULANCE': return <Ambulance size={24} className="text-blue-500" />;
            case 'FIRE': return <Flame size={24} className="text-orange-500" />;
            case 'POLICE': return <ShieldAlert size={24} className="text-purple-500" />;
            default: return <Activity size={24} className="text-slate-500" />;
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'ACCEPTED': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    return (
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="md:col-span-1 space-y-6">
                
                {/* AI Assistant Card */}
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl shadow-md p-5 border border-indigo-100">
                    <h2 className="text-lg font-bold text-indigo-900 mb-3 flex items-center gap-2">
                        <Bot className="text-indigo-600" /> AI Emergency Assistant
                    </h2>
                    <p className="text-xs text-indigo-700 mb-3">
                        Describe your situation. Our AI will automatically classify the emergency and provide immediate safety advice.
                    </p>
                    <textarea
                        className="w-full p-3 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-colors outline-none resize-none mb-3"
                        rows="3"
                        placeholder="e.g. Someone collapsed from chest pain..."
                        value={aiDescription}
                        onChange={(e) => setAiDescription(e.target.value)}
                    />
                    <button 
                        type="button"
                        onClick={handleAiAnalyze}
                        disabled={aiLoading || !aiDescription}
                        className={`w-full bg-indigo-600 text-white font-semibold py-2 rounded-lg transition-all flex items-center justify-center shadow-sm hover:bg-indigo-700 ${aiLoading ? 'opacity-70 cursor-wait' : ''} ${!aiDescription ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {aiLoading ? 'Analyzing...' : 'Analyze Emergency'}
                    </button>

                    {aiResult && (
                        <div className="mt-4 bg-white p-3 rounded-lg border-l-4 border-indigo-500 shadow-sm text-sm">
                            <div className="flex items-start gap-2">
                                <AlertCircle size={18} className="text-indigo-600 shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold text-slate-800">
                                        Type: <span className="text-indigo-600">{aiResult.type || 'N/A'}</span> 
                                        {aiResult.severity && <span className="ml-2 text-xs py-0.5 px-2 bg-red-100 text-red-800 rounded-full">Priority: {aiResult.severity}</span>}
                                    </p>
                                    <p className="text-slate-600 mt-1 leading-relaxed decoration-indigo-200">{aiResult.advice}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <Activity className="text-red-600" /> Dispatch Form
                    </h2>
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-600">Selected Type</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['AMBULANCE', 'FIRE', 'POLICE'].map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, type })}
                                        className={`py-3 flex flex-col items-center justify-center rounded-lg border-2 transition-all ${
                                            formData.type === type 
                                            ? 'border-red-500 bg-red-50 text-red-700 font-medium shadow-sm' 
                                            : 'border-slate-200 bg-white text-slate-500 hover:border-red-300 hover:bg-red-50/50'
                                        }`}
                                    >
                                        {getTypeIcon(type)}
                                        <span className="text-xs mt-1">{type}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-600">Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors outline-none"
                                    placeholder="Enter precise location..."
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className={`w-full bg-red-600 text-white font-bold py-3.5 rounded-lg transition-all transform active:scale-95 flex items-center justify-center shadow-lg hover:bg-red-700 hover:shadow-xl ${loading ? 'opacity-70 cursor-wait' : ''}`}
                        >
                            {loading ? 'Submitting...' : 'Dispatch Emergency Request'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="md:col-span-2">
                <div className="bg-white rounded-xl shadow-lg p-6 min-h-[500px]">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center justify-between">
                        <span>My Request History</span>
                        <span className="bg-slate-100 text-slate-600 text-sm px-3 py-1 rounded-full">{requests.length} total</span>
                    </h2>
                    
                    {requests.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                            <Activity size={48} className="mb-4 opacity-50" />
                            <p>You have no prior requests.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {requests.map(req => (
                                <div key={req.id} className="border border-slate-100 p-5 rounded-xl hover:shadow-md transition-shadow bg-slate-50/50 relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500 rounded-l-xl"></div>
                                    <div className="flex justify-between items-start mb-3 pl-2">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 bg-white rounded-lg shadow-sm">
                                                {getTypeIcon(req.type)}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-800 text-lg uppercase tracking-wide">{req.type}</h3>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyle(req.status)}`}>
                                                    {req.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right text-sm text-slate-500 flex items-center space-x-1">
                                            <Clock size={14} />
                                            <span>{new Date(req.timestamp).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <p className="text-slate-600 pl-2 flex items-start space-x-2 mt-3 bg-white p-3 rounded-lg border border-slate-100">
                                        <MapPin size={18} className="text-slate-400 mt-0.5 shrink-0" />
                                        <span>{req.location}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
