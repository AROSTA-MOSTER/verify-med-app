import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

// Screens
import QRScannerScreen from './src/screens/QRScanner';
import VerificationScreen from './src/screens/VerificationScreen';
import PhotoUploadScreen from './src/screens/PhotoUpload';
import HomeScreen from './src/screens/Home';
import HistoryScreen from './src/screens/History';
import SettingsScreen from './src/screens/Settings';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#6366f1',
                tabBarInactiveTintColor: '#9ca3af',
                tabBarStyle: {
                    backgroundColor: '#ffffff',
                    borderTopWidth: 1,
                    borderTopColor: '#e5e7eb',
                    paddingBottom: 5,
                    paddingTop: 5,
                    height: 60,
                },
                headerStyle: {
                    backgroundColor: '#6366f1',
                },
                headerTintColor: '#ffffff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'Home',
                    headerTitle: 'PharmaVerify',
                }}
            />
            <Tab.Screen
                name="Scanner"
                component={QRScannerScreen}
                options={{
                    tabBarLabel: 'Scan',
                    headerTitle: 'Scan Product',
                }}
            />
            <Tab.Screen
                name="History"
                component={HistoryScreen}
                options={{
                    tabBarLabel: 'History',
                    headerTitle: 'Scan History',
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarLabel: 'Settings',
                }}
            />
        </Tab.Navigator>
    );
}

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <NavigationContainer>
                    <StatusBar style="light" />
                    <Stack.Navigator
                        screenOptions={{
                            headerShown: false,
                        }}
                    >
                        <Stack.Screen name="MainTabs" component={MainTabs} />
                        <Stack.Screen
                            name="Verification"
                            component={VerificationScreen}
                            options={{
                                headerShown: true,
                                headerTitle: 'Verification Result',
                                headerStyle: {
                                    backgroundColor: '#6366f1',
                                },
                                headerTintColor: '#ffffff',
                            }}
                        />
                        <Stack.Screen
                            name="PhotoUpload"
                            component={PhotoUploadScreen}
                            options={{
                                headerShown: true,
                                headerTitle: 'Upload Photo',
                                headerStyle: {
                                    backgroundColor: '#6366f1',
                                },
                                headerTintColor: '#ffffff',
                            }}
                        />
                    </Stack.Navigator>
                </NavigationContainer>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
