import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
    const [notifications, setNotifications] = React.useState(true);
    const [autoVerify, setAutoVerify] = React.useState(false);
    const [saveHistory, setSaveHistory] = React.useState(true);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Preferences</Text>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <Text style={styles.settingLabel}>Push Notifications</Text>
                        <Text style={styles.settingDescription}>
                            Receive alerts about product recalls
                        </Text>
                    </View>
                    <Switch
                        value={notifications}
                        onValueChange={setNotifications}
                        trackColor={{ false: '#d1d5db', true: '#a5b4fc' }}
                        thumbColor={notifications ? '#6366f1' : '#f3f4f6'}
                    />
                </View>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <Text style={styles.settingLabel}>Auto-Verify on Scan</Text>
                        <Text style={styles.settingDescription}>
                            Automatically verify after QR scan
                        </Text>
                    </View>
                    <Switch
                        value={autoVerify}
                        onValueChange={setAutoVerify}
                        trackColor={{ false: '#d1d5db', true: '#a5b4fc' }}
                        thumbColor={autoVerify ? '#6366f1' : '#f3f4f6'}
                    />
                </View>

                <View style={styles.settingItem}>
                    <View style={styles.settingInfo}>
                        <Text style={styles.settingLabel}>Save Scan History</Text>
                        <Text style={styles.settingDescription}>
                            Keep a record of your verifications
                        </Text>
                    </View>
                    <Switch
                        value={saveHistory}
                        onValueChange={setSaveHistory}
                        trackColor={{ false: '#d1d5db', true: '#a5b4fc' }}
                        thumbColor={saveHistory ? '#6366f1' : '#f3f4f6'}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>

                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Version</Text>
                    <Text style={styles.infoValue}>1.0.0</Text>
                </View>

                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Blockchain Network</Text>
                    <Text style={styles.infoValue}>Cardano Mainnet</Text>
                </View>

                <TouchableOpacity style={styles.linkItem}>
                    <Text style={styles.linkText}>Privacy Policy</Text>
                    <Text style={styles.linkArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.linkItem}>
                    <Text style={styles.linkText}>Terms of Service</Text>
                    <Text style={styles.linkArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.linkItem}>
                    <Text style={styles.linkText}>Help & Support</Text>
                    <Text style={styles.linkArrow}>→</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    section: {
        marginTop: 24,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 12,
        paddingHorizontal: 16,
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    settingInfo: {
        flex: 1,
        marginRight: 16,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    settingDescription: {
        fontSize: 13,
        color: '#6b7280',
        lineHeight: 18,
    },
    infoItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    infoLabel: {
        fontSize: 15,
        color: '#6b7280',
    },
    infoValue: {
        fontSize: 15,
        fontWeight: '600',
        color: '#111827',
    },
    linkItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    linkText: {
        fontSize: 15,
        color: '#6366f1',
        fontWeight: '500',
    },
    linkArrow: {
        fontSize: 18,
        color: '#6366f1',
    },
});
