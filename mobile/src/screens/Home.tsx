import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
    const navigation = useNavigation();

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Welcome to PharmaVerify</Text>
                <Text style={styles.subtitle}>
                    Verify pharmaceutical products using blockchain technology
                </Text>
            </View>

            <View style={styles.actionContainer}>
                <TouchableOpacity
                    style={[styles.actionCard, styles.primaryCard]}
                    onPress={() => navigation.navigate('Scanner' as never)}
                >
                    <Text style={styles.actionIcon}>📱</Text>
                    <Text style={styles.actionTitle}>Scan QR Code</Text>
                    <Text style={styles.actionDescription}>
                        Scan product QR code for instant verification
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionCard, styles.secondaryCard]}
                    onPress={() => navigation.navigate('PhotoUpload' as never)}
                >
                    <Text style={styles.actionIcon}>📸</Text>
                    <Text style={styles.actionTitle}>Upload Photo</Text>
                    <Text style={styles.actionDescription}>
                        AI-powered packaging verification
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.infoSection}>
                <Text style={styles.infoTitle}>How It Works</Text>

                <View style={styles.stepCard}>
                    <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>1</Text>
                    </View>
                    <View style={styles.stepContent}>
                        <Text style={styles.stepTitle}>Scan or Upload</Text>
                        <Text style={styles.stepDescription}>
                            Use QR scanner or upload packaging photo
                        </Text>
                    </View>
                </View>

                <View style={styles.stepCard}>
                    <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>2</Text>
                    </View>
                    <View style={styles.stepContent}>
                        <Text style={styles.stepTitle}>Blockchain Verification</Text>
                        <Text style={styles.stepDescription}>
                            Product verified against Cardano blockchain
                        </Text>
                    </View>
                </View>

                <View style={styles.stepCard}>
                    <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>3</Text>
                    </View>
                    <View style={styles.stepContent}>
                        <Text style={styles.stepTitle}>AI Analysis</Text>
                        <Text style={styles.stepDescription}>
                            Packaging analyzed for authenticity
                        </Text>
                    </View>
                </View>

                <View style={styles.stepCard}>
                    <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>4</Text>
                    </View>
                    <View style={styles.stepContent}>
                        <Text style={styles.stepTitle}>Get Results</Text>
                        <Text style={styles.stepDescription}>
                            Instant verification with detailed information
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.statsSection}>
                <Text style={styles.infoTitle}>Platform Statistics</Text>
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>1.2M+</Text>
                        <Text style={styles.statLabel}>Verifications</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>500+</Text>
                        <Text style={styles.statLabel}>Partners</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>99.8%</Text>
                        <Text style={styles.statLabel}>Accuracy</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>24/7</Text>
                        <Text style={styles.statLabel}>Available</Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        backgroundColor: '#6366f1',
        padding: 24,
        paddingTop: 32,
        paddingBottom: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#e0e7ff',
        lineHeight: 24,
    },
    actionContainer: {
        padding: 16,
        marginTop: -20,
    },
    actionCard: {
        borderRadius: 16,
        padding: 24,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryCard: {
        backgroundColor: '#ffffff',
        borderWidth: 2,
        borderColor: '#6366f1',
    },
    secondaryCard: {
        backgroundColor: '#ffffff',
    },
    actionIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    actionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
    },
    actionDescription: {
        fontSize: 14,
        color: '#6b7280',
        lineHeight: 20,
    },
    infoSection: {
        padding: 16,
        marginTop: 8,
    },
    infoTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 16,
    },
    stepCard: {
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    stepNumber: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#6366f1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    stepNumberText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ffffff',
    },
    stepContent: {
        flex: 1,
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    stepDescription: {
        fontSize: 14,
        color: '#6b7280',
        lineHeight: 20,
    },
    statsSection: {
        padding: 16,
        marginTop: 8,
        marginBottom: 24,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statCard: {
        width: (width - 48) / 2,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 20,
        marginBottom: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#6366f1',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 14,
        color: '#6b7280',
    },
});
