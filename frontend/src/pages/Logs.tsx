import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface LogEntry {
    id: number;
    name: string;
    timestamp: string;
    snapshot_url: string | null;
}

const Logs = () => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
                const res = await axios.get(`${API_URL}/api/logs`);
                setLogs(res.data);
            } catch (err) {
                console.error("Failed to fetch logs", err);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    return (
        <div className="w-full max-w-4xl bg-white p-6 shadow-lg rounded-xl mt-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-2">Detection History</h2>
            {loading ? (
                <p className="text-slate-500">Loading logs...</p>
            ) : logs.length === 0 ? (
                <p className="text-slate-500">No detections found yet.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm whitespace-nowrap">
                        <thead className="uppercase tracking-wider border-b-2 border-slate-200 bg-slate-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 border-x border-slate-200">ID</th>
                                <th scope="col" className="px-6 py-3 border-x border-slate-200">Name</th>
                                <th scope="col" className="px-6 py-3 border-x border-slate-200">Timestamp</th>
                                <th scope="col" className="px-6 py-3 border-x border-slate-200">Snapshot</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log, index) => (
                                <tr key={log.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-indigo-50`}>
                                    <td className="px-6 py-3 border-x border-slate-200 text-slate-600">{log.id}</td>
                                    <td className="px-6 py-3 border-x border-slate-200 font-medium text-slate-800">
                                        {log.name === 'Unknown' ? <span className="text-red-600 font-semibold">Unknown</span> : log.name}
                                    </td>
                                    <td className="px-6 py-3 border-x border-slate-200 text-slate-600">{new Date(log.timestamp).toLocaleString()}</td>
                                    <td className="px-6 py-3 border-x border-slate-200">
                                        {log.snapshot_url ? (
                                            <img src={log.snapshot_url} alt="snapshot" className="h-10 w-10 object-cover rounded shadow" />
                                        ) : (
                                            <span className="text-slate-400 text-xs text-center border">No Image</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Logs;
