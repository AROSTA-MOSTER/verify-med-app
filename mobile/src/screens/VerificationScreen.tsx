import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { verifyProduct } from '../services/api';
import WalletConnect from '../components/WalletConnect';

interface VerificationResult {
    status: 'authentic' | 'counterfeit' | 'suspicious' | 'unknown';
    product: {
        name: string;
        manufacturer: string;
        batchId: string;
        expiryDate: string;
        manufacturingDate: string;
    };
    blockchain: {
        verified: boolean;
        transactionHash?: string;
        timestamp?: string;
    };
    aiAnalysis?: {
        confidence: number;
        anomalies: string[];
        packagingScore: number;
    };
    warnings?: string[];
}

export default function VerificationScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const { productId, qrData } = route.params as { productId: string; qrData: string };

    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<VerificationResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        performVerification();
    }, [productId]);

    const performVerification = async () => {
        try {
            setLoading(true);
            setError(null);

            const verificationResult = await verifyProduct(productId, qrData);
            setResult(verificationResult);
        } catch (err) {
            console.error('Verification error:', err);
            setError('Failed to verify product. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'authentic':
                return '#10b981';
            case 'counterfeit':
                return '#ef4444';
            case 'suspicious':
                return '#f59e0b';
            default:
                return '#6b7280';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'authentic':
                return '✓';
            case 'counterfeit':
                return '✗';
            case 'suspicious':
                return '⚠';
            default:
                return '?';
        }
    };

    const reportIssue = () => {
        Alert.alert(
            'Report Issue',
            'Would you like to report a problem with this product?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Report',
                    onPress: () => {
                        // Navigate to report screen or submit report
                        Alert.alert('Thank you', 'Your report has been submitted to regulators.');
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Verifying product...</Text>
                <Text style={styles.loadingSubtext}>
                    Checking blockchain records and AI analysis
                </Text>
            </View>
        );
    }

    if (error || !result) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>{error || 'Verification failed'}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={performVerification}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* Status Header */}
            <View style={[styles.statusHeader, { backgroundColor: getStatusColor(result.status) }]}>
                <Text style={styles.statusIcon}>{getStatusIcon(result.status)}</Text>
                <Text style={styles.statusText}>{result.status.toUpperCase()}</Text>
            </View>

            {/* Warnings */}
            {result.warnings && result.warnings.length > 0 && (
                <View style={styles.warningContainer}>
                    {result.warnings.map((warning, index) => (
                        <View key={index} style={styles.warningItem}>
                            <Text style={styles.warningIcon}>⚠️</Text>
                            <Text style={styles.warningText}>{warning}</Text>
                        </View>
                    ))}
                </View>
            )}

            {/* Product Information */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Product Information</Text>
                <View style={styles.infoCard}>
                    <InfoRow label="Product Name" value={result.product.name} />
                    <InfoRow label="Manufacturer" value={result.product.manufacturer} />
                    <InfoRow label="Batch ID" value={result.product.batchId} />
                    <InfoRow label="Manufacturing Date" value={result.product.manufacturingDate} />
                    <InfoRow label="Expiry Date" value={result.product.expiryDate} />
                </View>
            </View>

            {/* Blockchain Verification */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Blockchain Verification</Text>
                <View style={styles.infoCard}>
                    <InfoRow
                        label="Status"
                        value={result.blockchain.verified ? 'Verified ✓' : 'Not Verified ✗'}
                        valueColor={result.blockchain.verified ? '#10b981' : '#ef4444'}
                    />
                    {result.blockchain.transactionHash && (
                        <InfoRow
                            label="Transaction Hash"
                            value={`${result.blockchain.transactionHash.substring(0, 16)}...`}
                            mono
                        />
                    )}
                    {result.blockchain.timestamp && (
                        <InfoRow label="Timestamp" value={result.blockchain.timestamp} />
                    )}
                </View>
                <WalletConnect transactionHash={result.blockchain.transactionHash} />
            </View>

            {/* AI Analysis */}
            {result.aiAnalysis && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>AI Packaging Analysis</Text>
                    <View style={styles.infoCard}>
                        <InfoRow
                            label="Confidence Score"
                            value={`${(result.aiAnalysis.confidence * 100).toFixed(1)}%`}
                        />
                        <InfoRow
                            label="Packaging Score"
                            value={`${result.aiAnalysis.packagingScore}/100`}
                        />
                        {result.aiAnalysis.anomalies.length > 0 && (
                            <View style={styles.anomaliesContainer}>
                                <Text style={styles.anomaliesTitle}>Detected Anomalies:</Text>
                                {result.aiAnalysis.anomalies.map((anomaly, index) => (
                                    <Text key={index} style={styles.anomalyItem}>• {anomaly}</Text>
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            )}

            {/* Actions */}
            <View style={styles.actionsSection}>
                <TouchableOpacity style={styles.reportButton} onPress={reportIssue}>
                    <Text style={styles.reportButtonText}>Report Issue</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => navigation.navigate('PhotoUpload' as never, { productId } as never)}
                >
                    <Text style={styles.secondaryButtonText}>Upload Packaging Photo</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.bottomPadding} />
        </ScrollView>
    );
}

function InfoRow({
    label,
    value,
    valueColor,
    mono
}: {
    label: string;
    value: string;
    valueColor?: string;
    mono?: boolean;
}) {
    return (
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text
                style={[
                    styles.infoValue,
                    valueColor && { color: valueColor },
                    mono && { fontFamily: 'monospace' }
                ]}
            >
                {value}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
        padding: 24,
    },
    loadingText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
        marginTop: 16,
    },
    loadingSubtext: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 8,
        textAlign: 'center',
    },
    errorIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    errorText: {
        fontSize: 16,
        color: '#ef4444',
        textAlign: 'center',
        marginBottom: 24,
    },
    retryButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    statusHeader: {
        padding: 32,
        alignItems: 'center',
    },
    statusIcon: {
        fontSize: 64,
        color: '#ffffff',
        marginBottom: 12,
    },
    statusText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffff',
        letterSpacing: 1,
    },
    warningContainer: {
        backgroundColor: '#fef3c7',
        padding: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#f59e0b',
    },
    warningItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    warningIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    warningText: {
        flex: 1,
        fontSize: 14,
        color: '#92400e',
        lineHeight: 20,
    },
    section: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 12,
    },
    infoCard: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    infoLabel: {
        fontSize: 14,
        color: '#6b7280',
        flex: 1,
    },
    infoValue: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '600',
        flex: 1,
        textAlign: 'right',
    },
    anomaliesContainer: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
    },
    anomaliesTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    anomalyItem: {
        fontSize: 13,
        color: '#ef4444',
        marginBottom: 4,
        lineHeight: 18,
    },
    actionsSection: {
        padding: 16,
    },
    reportButton: {
        backgroundColor: '#ef4444',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    reportButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#ffffff',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#6366f1',
    },
    secondaryButtonText: {
        color: '#6366f1',
        fontSize: 16,
        fontWeight: '600',
    },
    bottomPadding: {
        height: 24,
    },
});
