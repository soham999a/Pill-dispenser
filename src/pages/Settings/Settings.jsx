import React from 'react';
import { User, LogOut, Shield, HelpCircle } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from '../../context/AuthContext';

export default function Settings() {
    const { currentUser, logout, userData } = useAuth();
    const [deviceId, setDeviceId] = React.useState(userData?.deviceId || '');
    const [isSaving, setIsSaving] = React.useState(false);

    const handleUpdateDevice = async (e) => {
        e.preventDefault();
        if (!currentUser) return;

        setIsSaving(true);
        try {
            const userRef = doc(db, "users", currentUser.uid);
            await updateDoc(userRef, {
                deviceId: deviceId
            });
            alert("Device ID updated successfully!");
        } catch (err) {
            alert("Failed to update Device ID: " + err.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <div className="u-flex u-justify-between u-items-center u-mb-4">
                <div>
                    <h1 className="u-text-2xl u-font-bold u-text-primary">Settings</h1>
                    <p className="u-text-gray">Manage your profile and device preferences</p>
                </div>
            </div>

            <div className="u-flex u-flex-col u-gap-6">
                <Card>
                    <CardHeader title="Caregiver Profile" action={<User size={20} className="u-text-gray" />} />
                    <div className="u-flex u-items-center u-gap-4 u-mb-6">
                        <div className="u-w-16 u-h-16 u-bg-gray-200 u-rounded-full u-flex u-items-center u-justify-center">
                            <User size={32} className="u-text-gray-500" />
                        </div>
                        <div>
                            <h3 className="u-font-bold u-text-lg">{userData?.name || 'Caregiver'}</h3>
                            <p className="u-text-gray">Primary Caregiver</p>
                        </div>
                    </div>

                    <div className="u-grid u-grid-cols-1 md:u-grid-cols-2 u-gap-4">
                        <Input label="Full Name" defaultValue={userData?.name || ''} />
                        <Input label="Email" defaultValue={userData?.email || ''} disabled />
                    </div>

                    <div className="u-mt-4 u-flex u-justify-end">
                        <Button>Save Changes</Button>
                    </div>
                </Card>

                <Card>
                    <CardHeader title="Device Configuration" action={<Shield size={20} className="u-text-gray" />} />
                    <form onSubmit={handleUpdateDevice}>
                        <Input
                            label="Hardware Device ID"
                            placeholder="Enter your ESP32 ID (e.g. ESP32_01)"
                            value={deviceId}
                            onChange={(e) => setDeviceId(e.target.value)}
                            className="u-mb-4"
                        />
                        <p className="u-text-sm u-text-gray u-mb-4">
                            Enter the unique ID printed on your Smart Pill Dispenser to link it to your account.
                        </p>
                        <Button type="submit" variant="primary" disabled={isSaving}>
                            {isSaving ? 'Linking...' : 'Link Device'}
                        </Button>
                    </form>

                    <div className="u-mt-6 u-pt-6 u-border-t">
                        <h4 className="u-font-medium u-mb-2">System Actions</h4>
                        <div className="u-flex u-justify-between u-items-center u-p-3 u-bg-gray-50 u-rounded-lg">
                            <div>
                                <span className="u-font-medium u-block">Reset Settings</span>
                                <span className="u-text-sm u-text-gray">Clear all local configurations</span>
                            </div>
                            <Button variant="danger" size="sm">Reset</Button>
                        </div>
                    </div>
                </Card>

                <Card>
                    <CardHeader title="Support" action={<HelpCircle size={20} className="u-text-gray" />} />
                    <div className="u-flex u-gap-4">
                        <Button variant="outline" fullWidth>Help Center</Button>
                        <Button variant="outline" fullWidth>Contact Support</Button>
                    </div>
                </Card>

                <div className="u-mt-2">
                    <Button variant="outline" className="u-text-red u-border-red-200" onClick={logout} fullWidth>
                        <LogOut size={18} /> Sign Out
                    </Button>
                </div>
            </div>
        </div>
    );
}
