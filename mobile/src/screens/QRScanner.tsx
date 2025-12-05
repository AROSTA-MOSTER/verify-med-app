import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Vibration,
} from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useNavigation } from '@react-navigation/native';
import { verifyProduct } from '../services/api';

export default function QRScannerScreen() {
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [scanned, setScanned] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const navigation = useNavigation();

    useEffect(() => {
        const getBarCodeScannerPermissions = async () => {
            const { status } = await BarCodeScanner.requestPermissionsAsync();
            setHasPermission(status === 'granted');
        };

        getBarCodeScannerPermissions();
    }, []);

    const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
        if (scanned || isProcessing) return;

        setScanned(true);
        setIsProcessing(true);
        Vibration.vibrate(100);

        try {
            // Extract product ID from QR code data
            const productId = extractProductId(data);

            if (!productId) {
                Alert.alert('Invalid QR Code', 'This QR code is not a valid pharmaceutical product code.');
                resetScanner();
                return;
            }

            // Navigate to verification screen with product ID
            navigation.navigate('Verification' as never, { productId, qrData: data } as never);

            // Reset scanner after navigation
            setTimeout(() => resetScanner(), 2000);
        } catch (error) {
            console.error('Scan error:', error);
            Alert.alert('Error', 'Failed to process QR code. Please try again.');
            resetScanner();
        }
    };

    const extractProductId = (qrData: string): string | null => {
        // Handle different QR code formats
        try {
            // Format 1: Direct product ID
            if (/^[A-Z0-9]{8,20}$/.test(qrData)) {
                return qrData;
            }

            // Format 2: URL with product ID
            const urlMatch = qrData.match(/product[=/]([A-Z0-9]+)/i);
            if (urlMatch) {
                return urlMatch[1];
            }

            // Format 3: JSON format
            if (qrData.startsWith('{')) {
                const parsed = JSON.parse(qrData);
                return parsed.productId || parsed.batchId || parsed.id;
            }

            return null;
        } catch {
            return null;
        }
    };

    const resetScanner = () => {
        setScanned(false);
        setIsProcessing(false);
    };

    if (hasPermission === null) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>Requesting camera permission...</Text>
            </View>
        );
    }

    if (hasPermission === false) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>No access to camera</Text>
                <Text style={styles.submessage}>
                    Please enable camera permissions in your device settings to scan QR codes.
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <BarCodeScanner
                onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
                style={StyleSheet.absoluteFillObject}
                barCodeTypes={[
                    BarCodeScanner.Constants.BarCodeType.qr,
                    BarCodeScanner.Constants.BarCodeType.ean13,
                    BarCodeScanner.Constants.BarCodeType.ean8,
                    BarCodeScanner.Constants.BarCodeType.code128,
                ]}
            />

            {/* Scanning overlay */}
            <View style={styles.overlay}>
                <View style={styles.topOverlay} />
                <View style={styles.middleRow}>
                    <View style={styles.sideOverlay} />
                    <View style={styles.scanArea}>
                        <View style={[styles.corner, styles.topLeft]} />
                        <View style={[styles.corner, styles.topRight]} />
                        <View style={[styles.corner, styles.bottomLeft]} />
                        <View style={[styles.corner, styles.bottomRight]} />
                    </View>
                    <View style={styles.sideOverlay} />
                </View>
                <View style={styles.bottomOverlay}>
                    <View style={styles.instructionContainer}>
                        <Text style={styles.instruction}>
                            {isProcessing ? 'Processing...' : 'Align QR code within frame'}
                        </Text>
                        {scanned && (
                            <TouchableOpacity
                                style={styles.rescanButton}
                                onPress={resetScanner}
                            >
                                <Text style={styles.rescanButtonText}>Tap to Scan Again</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    message: {
        fontSize: 18,
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 12,
        paddingHorizontal: 24,
    },
    submessage: {
        fontSize: 14,
        color: '#9ca3af',
        textAlign: 'center',
        paddingHorizontal: 32,
        lineHeight: 20,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
    },
    topOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    middleRow: {
        flexDirection: 'row',
    },
    sideOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    scanArea: {
        width: 280,
        height: 280,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#6366f1',
    },
    topLeft: {
        top: 0,
        left: 0,
        borderTopWidth: 4,
        borderLeftWidth: 4,
    },
    topRight: {
        top: 0,
        right: 0,
        borderTopWidth: 4,
        borderRightWidth: 4,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
        borderBottomWidth: 4,
        borderLeftWidth: 4,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
        borderBottomWidth: 4,
        borderRightWidth: 4,
    },
    bottomOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    instructionContainer: {
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    instruction: {
        fontSize: 16,
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 16,
    },
    rescanButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    rescanButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});
