import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRoute, useNavigation } from '@react-navigation/native';
import { uploadPackagingPhoto } from '../services/api';

export default function PhotoUploadScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const { productId } = (route.params as { productId?: string }) || {};

    const [image, setImage] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert('Permission Required', 'Permission to access camera roll is required!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setAnalysisResult(null);
        }
    };

    const takePhoto = async () => {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

        if (permissionResult.granted === false) {
            Alert.alert('Permission Required', 'Permission to access camera is required!');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setAnalysisResult(null);
        }
    };

    const uploadAndAnalyze = async () => {
        if (!image) {
            Alert.alert('No Image', 'Please select or capture an image first.');
            return;
        }

        setUploading(true);
        try {
            const result = await uploadPackagingPhoto(image, productId);
            setAnalysisResult(result);

            if (result.anomalyDetected) {
                Alert.alert(
                    'Anomaly Detected',
                    'The AI has detected potential issues with the packaging. Please review the results.',
                    [{ text: 'OK' }]
                );
            } else {
                Alert.alert(
                    'Analysis Complete',
                    'Packaging appears authentic based on AI analysis.',
                    [{ text: 'OK' }]
                );
            }
        } catch (error) {
            console.error('Upload error:', error);
            Alert.alert('Error', 'Failed to upload and analyze image. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Packaging Verification</Text>
                <Text style={styles.subtitle}>
                    Upload or capture a photo of the product packaging for AI-powered authenticity analysis
                </Text>
            </View>

            {!image ? (
                <View style={styles.actionContainer}>
                    <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
                        <Text style={styles.actionIcon}>📷</Text>
                        <Text style={styles.actionText}>Take Photo</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
                        <Text style={styles.actionIcon}>🖼️</Text>
                        <Text style={styles.actionText}>Choose from Gallery</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.imageContainer}>
                    <Image source={{ uri: image }} style={styles.image} />

                    <View style={styles.imageActions}>
                        <TouchableOpacity
                            style={styles.changeButton}
                            onPress={() => setImage(null)}
                        >
                            <Text style={styles.changeButtonText}>Change Image</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
                            onPress={uploadAndAnalyze}
                            disabled={uploading}
                        >
                            {uploading ? (
                                <ActivityIndicator color="#ffffff" />
                            ) : (
                                <Text style={styles.uploadButtonText}>Analyze Packaging</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {analysisResult && (
                <View style={styles.resultsContainer}>
                    <Text style={styles.resultsTitle}>Analysis Results</Text>

                    <View style={styles.resultCard}>
                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Authenticity Score</Text>
                            <Text style={[
                                styles.resultValue,
                                { color: analysisResult.score > 80 ? '#10b981' : '#f59e0b' }
                            ]}>
                                {analysisResult.score}%
                            </Text>
                        </View>

                        <View style={styles.resultRow}>
                            <Text style={styles.resultLabel}>Confidence</Text>
                            <Text style={styles.resultValue}>
                                {(analysisResult.confidence * 100).toFixed(1)}%
                            </Text>
                        </View>

                        {analysisResult.anomalies && analysisResult.anomalies.length > 0 && (
                            <View style={styles.anomaliesSection}>
                                <Text style={styles.anomaliesTitle}>Detected Issues:</Text>
                                {analysisResult.anomalies.map((anomaly: string, index: number) => (
                                    <Text key={index} style={styles.anomalyText}>• {anomaly}</Text>
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            )}

            <View style={styles.tipsContainer}>
                <Text style={styles.tipsTitle}>📋 Tips for Best Results</Text>
                <Text style={styles.tipText}>• Ensure good lighting</Text>
                <Text style={styles.tipText}>• Capture the entire packaging</Text>
                <Text style={styles.tipText}>• Keep the image in focus</Text>
                <Text style={styles.tipText}>• Include any security features</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        backgroundColor: '#ffffff',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6b7280',
        lineHeight: 20,
    },
    actionContainer: {
        padding: 20,
        gap: 16,
    },
    actionButton: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 32,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#6366f1',
        borderStyle: 'dashed',
    },
    actionIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    actionText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#6366f1',
    },
    imageContainer: {
        padding: 20,
    },
    image: {
        width: '100%',
        height: 300,
        borderRadius: 12,
        backgroundColor: '#e5e7eb',
    },
    imageActions: {
        marginTop: 16,
        gap: 12,
    },
    changeButton: {
        backgroundColor: '#ffffff',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#d1d5db',
    },
    changeButtonText: {
        fontSize: 16,
        color: '#6b7280',
        fontWeight: '600',
    },
    uploadButton: {
        backgroundColor: '#6366f1',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    uploadButtonDisabled: {
        opacity: 0.6,
    },
    uploadButtonText: {
        fontSize: 16,
        color: '#ffffff',
        fontWeight: '600',
    },
    resultsContainer: {
        padding: 20,
    },
    resultsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 12,
    },
    resultCard: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    resultRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    resultLabel: {
        fontSize: 15,
        color: '#6b7280',
    },
    resultValue: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#111827',
    },
    anomaliesSection: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
    },
    anomaliesTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#ef4444',
        marginBottom: 8,
    },
    anomalyText: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 4,
        lineHeight: 20,
    },
    tipsContainer: {
        margin: 20,
        backgroundColor: '#eff6ff',
        borderRadius: 12,
        padding: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#6366f1',
    },
    tipsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e40af',
        marginBottom: 12,
    },
    tipText: {
        fontSize: 14,
        color: '#1e40af',
        marginBottom: 6,
        lineHeight: 20,
    },
});
