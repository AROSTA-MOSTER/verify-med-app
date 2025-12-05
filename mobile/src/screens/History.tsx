import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

interface ScanHistoryItem {
    id: string;
    productName: string;
    batchId: string;
    status: 'authentic' | 'counterfeit' | 'suspicious';
    timestamp: string;
}

export default function HistoryScreen() {
    const [history, setHistory] = React.useState<ScanHistoryItem[]>([]);
    const navigation = useNavigation();

    useFocusEffect(
        React.useCallback(() => {
            loadHistory();
        }, [])
    );

    const loadHistory = async () => {
        try {
            const stored = await AsyncStorage.getItem('scan_history');
            if (stored) {
                setHistory(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    };

    const clearHistory = async () => {
        try {
            await AsyncStorage.removeItem('scan_history');
            setHistory([]);
        } catch (error) {
            console.error('Failed to clear history:', error);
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

    const renderItem = ({ item }: { item: ScanHistoryItem }) => (
        <TouchableOpacity
            style={styles.historyItem}
            onPress={() => navigation.navigate('Verification' as never, { productId: item.batchId } as never)}
        >
            <View style={styles.itemHeader}>
                <Text style={styles.productName}>{item.productName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>
            <Text style={styles.batchId}>Batch: {item.batchId}</Text>
            <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleString()}</Text>
        </TouchableOpacity>
    );

    if (history.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📋</Text>
                <Text style={styles.emptyText}>No scan history yet</Text>
                <Text style={styles.emptySubtext}>
                    Your verification history will appear here
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={history}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
            />
            <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
                <Text style={styles.clearButtonText}>Clear History</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center',
    },
    listContainer: {
        padding: 16,
    },
    historyItem: {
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
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    productName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        flex: 1,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#ffffff',
        textTransform: 'uppercase',
    },
    batchId: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 4,
    },
    timestamp: {
        fontSize: 12,
        color: '#9ca3af',
    },
    clearButton: {
        margin: 16,
        backgroundColor: '#ef4444',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    clearButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});
