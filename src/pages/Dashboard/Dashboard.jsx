import React, { useState } from 'react';
import { doc, onSnapshot, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import Card, { CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Wifi, Battery, Clock, Pill, AlertTriangle } from 'lucide-react'; // Added icon imports
import './Dashboard.css';

export default function Dashboard() {
    const { currentUser, userData } = useAuth();
    const [deviceData, setDeviceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDispenseModalOpen, setIsDispenseModalOpen] = useState(false);
    const [error, setError] = useState(null);

    // Subscribe to device data in real-time
    React.useEffect(() => {
        if (!userData?.deviceId) {
            setLoading(false);
            return;
        }

        const deviceRef = doc(db, "devices", userData.deviceId);

        const unsubscribe = onSnapshot(deviceRef, (docSnap) => {
            if (docSnap.exists()) {
                setDeviceData(docSnap.data());
                setError(null);
            } else {
                setError("Device not found. Please check your Device ID in settings.");
            }
            setLoading(false);
        }, (err) => {
            console.error("Firestore error:", err);
            setError("Failed to fetch device data: " + err.message);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userData?.deviceId]);

    const handleDispense = async () => {
        if (!userData?.deviceId) return;

        try {
            const deviceRef = doc(db, "devices", userData.deviceId);
            await updateDoc(deviceRef, {
                "currentCommand": {
                    commandId: `CMD_${Date.now()}`,
                    action: "DISPENSE",
                    slot: 1,
                    timestamp: new Date().toISOString(),
                    status: "PENDING"
                }
            });
            setIsDispenseModalOpen(false);
            alert("Dispense command sent to device!");
        } catch (err) {
            alert("Failed to send command: " + err.message);
        }
    };

    // Status Logic
    const isActuallyOnline = () => {
        if (!deviceData?.heartbeat?.lastPing) return false;
        const lastPing = new Date(deviceData.heartbeat.lastPing).getTime();
        const now = Date.now();
        return (now - lastPing) < 120000;
    };

    const isDeviceBusy = () => {
        return deviceData?.currentCommand?.status === 'PENDING' ||
            deviceData?.currentCommand?.status === 'ACTIVE';
    };

    const hasDispenseFailed = () => {
        return deviceData?.currentCommand?.status === 'FAILED' ||
            deviceData?.currentCommand?.status === 'FAILED_NO_PILL_DETECTED';
    };

    if (loading) {
        return <div className="u-flex u-justify-center u-p-12">Loading dashboard...</div>;
    }

    return (
        <div>
            <div className="u-flex u-justify-between u-items-center u-mb-4">
                <div>
                    <h1 className="u-text-2xl u-font-bold u-text-primary">Dashboard</h1>
                    <p className="u-text-gray">Overview of your pill dispenser system</p>
                </div>
                <div className="u-text-sm u-text-gray">
                    Last Heartbeat: {deviceData?.heartbeat?.lastPing ? new Date(deviceData.heartbeat.lastPing).toLocaleTimeString() : 'Never'}
                </div>
            </div>

            {/* Safety Alerts & Status */}
            {!isActuallyOnline() && userData?.deviceId && (
                <div className="u-mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg flex items-center gap-3 text-gray-600">
                    <Wifi size={20} />
                    <span className="font-medium">Device is currently offline. Remote dispensing disabled.</span>
                </div>
            )}

            {isDeviceBusy() && (
                <div className="u-mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3 text-blue-700 animate-pulse">
                    <Clock size={20} />
                    <span className="font-medium">Dispensing in progress... Please wait.</span>
                </div>
            )}

            {hasDispenseFailed() && (
                <div className="u-mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
                    <AlertTriangle size={20} />
                    <div>
                        <span className="font-bold u-block">Dispense Failed</span>
                        <span className="u-text-sm">{deviceData.currentCommand.status === 'FAILED_NO_PILL_DETECTED' ? 'Pill not detected by IR sensor.' : 'Device failed to respond.'}</span>
                    </div>
                    <Button variant="danger" size="sm" className="u-ml-auto" onClick={() => updateDoc(doc(db, "devices", userData.deviceId), { "currentCommand.status": "DISMISSED" })}>Dismiss</Button>
                </div>
            )}

            {!userData?.deviceId && (
                <div className="u-mb-4 p-6 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                    <h3 className="u-font-bold u-mb-1">Welcome, {userData?.name}!</h3>
                    <p className="u-text-sm">You haven't linked a device yet. Go to **Settings** to enter your dispenser ID and start monitoring.</p>
                </div>
            )}

            {error && (
                <div className="u-mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                    {error}
                </div>
            )}

            <div className="dashboard-grid">
                {/* Device Status */}
                <Card>
                    <CardHeader
                        title="Device Status"
                        action={
                            <Badge variant={isActuallyOnline() ? 'success' : 'danger'}>
                                {isActuallyOnline() ? 'Online' : 'Offline'}
                            </Badge>
                        }
                    />
                    <div className="status-card">
                        <div className="u-flex u-justify-between u-items-center">
                            <span className="u-text-gray u-text-sm">Connectivity</span>
                            <div className="status-indicator">
                                <Wifi size={16} className={isActuallyOnline() ? 'u-text-green' : 'u-text-gray'} />
                                <span className="u-text-sm u-font-medium">{isActuallyOnline() ? 'Connected' : 'Disconnected'}</span>
                            </div>
                        </div>

                        <div className="u-flex u-justify-between u-items-center">
                            <span className="u-text-gray u-text-sm">Battery</span>
                            <div className="status-indicator">
                                <Battery size={16} className={deviceData?.battery > 20 ? 'u-text-green' : 'u-text-red'} />
                                <span className="u-text-sm u-font-medium">{deviceData?.battery || 0}%</span>
                            </div>
                        </div>

                        <div className="u-flex u-justify-between u-items-center">
                            <span className="u-text-gray u-text-sm">Last Sync</span>
                            <span className="u-text-sm">{deviceData?.heartbeat?.lastPing ? new Date(deviceData.heartbeat.lastPing).toLocaleTimeString() : 'Never'}</span>
                        </div>
                    </div>
                </Card>

                {/* Next Dose */}
                <Card className="next-dose-card">
                    <CardHeader title="Next Scheduled Dose" action={<Clock size={20} className="u-text-primary" />} />
                    <div className="u-flex u-flex-col u-gap-2">
                        <span className="next-dose-time">08:00 PM</span>
                        <span className="next-dose-detail">Today, Jan 14</span>

                        <div className="u-mt-4 p-3 bg-white/50 rounded-lg border border-blue-100">
                            <div className="u-flex u-items-center u-gap-2 u-mb-1">
                                <Badge variant="info">Slot 1</Badge>
                                <span className="u-font-bold u-text-sm">{deviceData?.slots?.slot1?.medicine || 'Aspirin'}</span>
                            </div>
                            <div className="u-text-sm u-text-gray">1 tablet</div>
                        </div>
                    </div>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader title="Quick Actions" />
                    <div className="u-flex u-flex-col u-gap-4">
                        <Button
                            variant="primary"
                            fullWidth
                            icon={<Pill size={18} />}
                            onClick={() => setIsDispenseModalOpen(true)}
                            disabled={!isActuallyOnline() || isDeviceBusy()}
                        >
                            {isDeviceBusy() ? 'Busy...' : 'Dispense Now'}
                        </Button>
                        <Button variant="outline" fullWidth>
                            View Schedule
                        </Button>
                        <Button variant="outline" fullWidth>
                            View History
                        </Button>
                    </div>
                </Card>
            </div>

            <Modal
                isOpen={isDispenseModalOpen}
                onClose={() => setIsDispenseModalOpen(false)}
                title="Confirm Dispense"
                footer={
                    <>
                        <Button variant="outline" onClick={() => setIsDispenseModalOpen(false)}>Cancel</Button>
                        <Button variant="primary" onClick={handleDispense}>Confirm Dispense</Button>
                    </>
                }
            >
                <div className="u-flex u-flex-col u-gap-4">
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3 text-yellow-800">
                        <AlertTriangle size={24} className="flex-shrink-0" />
                        <div>
                            <p className="font-bold">Safety Warning</p>
                            <p className="text-sm">Dispensing medicine should only be done when prescribed. Ensure the patient is ready to receive the medication.</p>
                        </div>
                    </div>
                    <p>This action will immediately dispense pills from <strong>Slot 1</strong>.</p>
                </div>
            </Modal>
        </div>
    );
}
