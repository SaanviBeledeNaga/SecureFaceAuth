import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { attendanceRepository, AttendanceLog } from '../storage/repositories/AttendanceRepository';
import { syncService } from '../sync/SyncService';
import { networkManager } from '../sync/NetworkManager';

export const PendingSyncScreen = ({ navigation }: any) => {
    const [pendingRecords, setPendingRecords] = useState<AttendanceLog[]>([]);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isOnline, setIsOnline] = useState(networkManager.isOnline());

    const loadRecords = async () => {
        const records = await attendanceRepository.getPendingSyncLogs();
        setPendingRecords(records);
    };

    useEffect(() => {
        loadRecords();
        
        // Mock network listener for UI
        const interval = setInterval(() => {
            setIsOnline(networkManager.isOnline());
        }, 2000);
        
        return () => clearInterval(interval);
    }, []);

    const handleSync = async () => {
        setIsSyncing(true);
        await syncService.syncAll();
        await loadRecords();
        setIsSyncing(false);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtn}>Back</Text>
                </TouchableOpacity>
                <View style={[styles.statusBadge, isOnline ? styles.badgeOnline : styles.badgeOffline]}>
                    <Text style={styles.badgeText}>{isOnline ? 'Online' : 'Offline'}</Text>
                </View>
            </View>

            <Text style={styles.title}>Pending Syncs</Text>
            <Text style={styles.subtitle}>Records: {pendingRecords.length}</Text>

            <ScrollView style={styles.list}>
                {pendingRecords.length === 0 ? (
                    <Text style={styles.emptyText}>All records are synced.</Text>
                ) : (
                    pendingRecords.map((record) => (
                        <View key={record.id} style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardTitle}>{record.employeeName || record.userId}</Text>
                                <Text style={[styles.statusText, record.status === 'Authenticated' ? styles.textSuccess : styles.textError]}>
                                    {record.status}
                                </Text>
                            </View>
                            <Text style={styles.cardDetail}>{new Date(record.timestamp).toLocaleString()}</Text>
                            <Text style={styles.cardDetail}>Device: {record.deviceId}</Text>
                        </View>
                    ))
                )}
            </ScrollView>

            <TouchableOpacity 
                style={[styles.syncBtn, (!isOnline || pendingRecords.length === 0 || isSyncing) && styles.syncBtnDisabled]} 
                onPress={handleSync}
                disabled={!isOnline || pendingRecords.length === 0 || isSyncing}
            >
                {isSyncing ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.syncBtnText}>Sync Now to Backend</Text>
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 20,
    },
    backBtn: {
        color: colors.primary,
        ...typography.body,
        fontWeight: 'bold',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    badgeOnline: { backgroundColor: 'rgba(76, 175, 80, 0.2)' },
    badgeOffline: { backgroundColor: 'rgba(244, 67, 54, 0.2)' },
    badgeText: { color: colors.text, ...typography.caption },
    title: {
        ...typography.h2,
        color: colors.primary,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: 24,
    },
    list: {
        flex: 1,
    },
    emptyText: {
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: 40,
        ...typography.body,
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    cardTitle: {
        ...typography.h3,
        color: colors.text,
    },
    statusText: {
        ...typography.caption,
        fontWeight: 'bold',
    },
    textSuccess: { color: colors.success },
    textError: { color: colors.error },
    cardDetail: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: 4,
    },
    syncBtn: {
        backgroundColor: colors.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
    },
    syncBtnDisabled: {
        opacity: 0.5,
    },
    syncBtnText: {
        color: '#FFFFFF',
        ...typography.body,
        fontWeight: 'bold',
    }
});
