import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    Alert,
} from 'react-native';

interface WalletConnectProps {
    transactionHash?: string;
}

export default function WalletConnect({ transactionHash }: WalletConnectProps) {
    const [connected, setConnected] = useState(false);
    const [walletAddress, setWalletAddress] = useState<string | null>(null);

    const connectWallet = async () => {
        try {
            // In a real implementation, this would integrate with Cardano wallet providers
            // like Nami, Eternl, Flint, etc. using cardano-connect-with-wallet

            Alert.alert(
                'Connect Wallet',
                'Choose your Cardano wallet',
                [
                    {
                        text: 'Nami',
                        onPress: () => handleWalletConnection('nami'),
                    },
                    {
                        text: 'Eternl',
                        onPress: () => handleWalletConnection('eternl'),
                    },
                    {
                        text: 'Flint',
                        onPress: () => handleWalletConnection('flint'),
                    },
                    {
                        text: 'Cancel',
                        style: 'cancel',
                    },
                ]
            );
        } catch (error) {
            console.error('Wallet connection error:', error);
            Alert.alert('Error', 'Failed to connect wallet');
        }
    };

    const handleWalletConnection = async (walletType: string) => {
        // Simulate wallet connection
        // In production, use @cardano-foundation/cardano-connect-with-wallet
        setTimeout(() => {
            const mockAddress = 'addr1qxy...abc123';
            setWalletAddress(mockAddress);
            setConnected(true);
            Alert.alert('Success', `Connected to ${walletType} wallet`);
        }, 1000);
    };

    const viewOnBlockchain = () => {
        if (transactionHash) {
            // Open Cardano explorer (CardanoScan or similar)
            const explorerUrl = `https://cardanoscan.io/transaction/${transactionHash}`;
            Linking.openURL(explorerUrl);
        }
    };

    const disconnectWallet = () => {
        setConnected(false);
        setWalletAddress(null);
        Alert.alert('Disconnected', 'Wallet has been disconnected');
    };

    return (
        <View style={styles.container}>
            {!connected ? (
                <TouchableOpacity style={styles.connectButton} onPress={connectWallet}>
                    <Text style={styles.connectButtonText}>🔗 Connect Cardano Wallet</Text>
                </TouchableOpacity>
            ) : (
                <View style={styles.connectedContainer}>
                    <View style={styles.walletInfo}>
                        <Text style={styles.connectedLabel}>Connected Wallet</Text>
                        <Text style={styles.walletAddress}>{walletAddress}</Text>
                    </View>
                    <TouchableOpacity style={styles.disconnectButton} onPress={disconnectWallet}>
                        <Text style={styles.disconnectButtonText}>Disconnect</Text>
                    </TouchableOpacity>
                </View>
            )}

            {transactionHash && (
                <TouchableOpacity style={styles.explorerButton} onPress={viewOnBlockchain}>
                    <Text style={styles.explorerButtonText}>View on Blockchain Explorer</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 16,
    },
    connectButton: {
        backgroundColor: '#6366f1',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    connectButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },
    connectedContainer: {
        backgroundColor: '#f0fdf4',
        borderRadius: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: '#86efac',
    },
    walletInfo: {
        marginBottom: 8,
    },
    connectedLabel: {
        fontSize: 12,
        color: '#166534',
        marginBottom: 4,
    },
    walletAddress: {
        fontSize: 14,
        fontWeight: '600',
        color: '#15803d',
        fontFamily: 'monospace',
    },
    disconnectButton: {
        backgroundColor: '#ffffff',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 6,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#86efac',
    },
    disconnectButtonText: {
        color: '#166534',
        fontSize: 14,
        fontWeight: '600',
    },
    explorerButton: {
        backgroundColor: '#ffffff',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#6366f1',
    },
    explorerButtonText: {
        color: '#6366f1',
        fontSize: 14,
        fontWeight: '600',
    },
});
