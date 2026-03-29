import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Info,
  CheckCircle2,
  Circle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react-native';
import { format } from 'date-fns';
import { useReportStore, type ReportStatus } from '../store/reportStore';

const statusMeta = {
  pending: {
    label: 'Pending',
    color: '#F59E0B',
    bg: '#FEF3C7',
    surface: '#FFF7ED',
  },
  in_progress: {
    label: 'In Progress',
    color: '#2563EB',
    bg: '#DBEAFE',
    surface: '#EFF6FF',
  },
  resolved: {
    label: 'Resolved',
    color: '#059669',
    bg: '#D1FAE5',
    surface: '#ECFDF5',
  },
};

const statusOptions: ReportStatus[] = ['pending', 'in_progress', 'resolved'];

export const ReportDetailsScreen = ({ route, navigation }: any) => {
  const { reportId } = route.params;
  const { reports, loading, updatingReportId, fetchReportById, fetchReports, updateReportStatus } =
    useReportStore();
  const [didTryFetch, setDidTryFetch] = useState(false);
  const heroEntrance = useRef(new Animated.Value(0)).current;
  const cardEntrance = useRef(new Animated.Value(0)).current;

  const report = useMemo(() => reports.find((r) => r.id === reportId), [reports, reportId]);

  useEffect(() => {
    if (!report && !didTryFetch) {
      setDidTryFetch(true);
      fetchReportById(reportId);
    }
  }, [didTryFetch, fetchReportById, report, reportId]);

  useEffect(() => {
    Animated.stagger(110, [
      Animated.timing(heroEntrance, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(cardEntrance, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const intervalId = setInterval(() => {
      fetchReports({ silent: true });
    }, 12000);

    return () => clearInterval(intervalId);
  }, [cardEntrance, fetchReports, heroEntrance]);

  if (!report && loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading report details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!report) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingState}>
          <Text style={styles.notFoundTitle}>Report not found</Text>
          <Text style={styles.notFoundText}>
            This ticket could not be loaded. Return to the report list and try again.
          </Text>
          <TouchableOpacity style={styles.backToListButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backToListText}>Back to reports</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const parsedCreatedAt = new Date(report.createdAt);
  const createdAtLabel = Number.isFinite(parsedCreatedAt.getTime())
    ? format(parsedCreatedAt, "MMM dd, yyyy 'at' p")
    : 'Unknown time';

  const steps = [
    {
      key: 'pending',
      label: 'Report Received',
      description: 'Your outage report has been logged and is waiting for dispatch review.',
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      description: 'The issue is being investigated and a technician has been assigned.',
    },
    {
      key: 'resolved',
      label: 'Resolved',
      description: 'The issue has been fixed and the service has been restored.',
    },
  ] as const;

  const currentStepIndex = Math.max(0, steps.findIndex((step) => step.key === report.status));
  const currentStatus = statusMeta[report.status];
  const isUpdating = updatingReportId === report.id;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft color="#0F172A" size={22} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Track Progress</Text>
          <Text style={styles.subtitle}>Live status and dispatch progress for this report.</Text>
        </View>
        <TouchableOpacity
          onPress={() => fetchReports()}
          style={styles.refreshButton}
          disabled={loading}
        >
          <RefreshCw color="#2563EB" size={18} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={[
            styles.heroCard,
            { backgroundColor: currentStatus.surface },
            {
              opacity: heroEntrance,
              transform: [
                {
                  translateY: heroEntrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [18, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleBlock}>
              <Text style={styles.reportTitle}>{report.title}</Text>
              <Text style={styles.ticketId}>Ticket #{report.id}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: currentStatus.bg }]}>
              <Text style={[styles.statusBadgeText, { color: currentStatus.color }]}>
                {currentStatus.label}
              </Text>
            </View>
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.detailItem}>
              <Clock size={16} color="#64748B" />
              <Text style={styles.detailText}>{createdAtLabel}</Text>
            </View>
            <View style={styles.detailItem}>
              <MapPin size={16} color="#64748B" />
              <Text style={styles.detailText}>
                {report.scope.charAt(0).toUpperCase() + report.scope.slice(1)}
              </Text>
            </View>
          </View>

          <View style={styles.descriptionContainer}>
            <Info size={16} color="#64748B" style={styles.inlineIcon} />
            <Text style={styles.descriptionText}>{report.description}</Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            {
              opacity: cardEntrance,
              transform: [
                {
                  translateY: cardEntrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.controlCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Update Status</Text>
              <Text style={styles.sectionCaption}>Tap a step to move the report forward</Text>
            </View>

            <View style={styles.statusPickerRow}>
              {statusOptions.map((status) => {
                const meta = statusMeta[status];
                const isActive = report.status === status;

                return (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      { backgroundColor: isActive ? meta.bg : '#F8FAFC' },
                    ]}
                    onPress={() => updateReportStatus(report.id, status)}
                    disabled={isUpdating}
                    activeOpacity={0.85}
                  >
                    {isUpdating && isActive ? (
                      <ActivityIndicator size="small" color={meta.color} />
                    ) : (
                      <Text
                        style={[styles.statusOptionText, { color: isActive ? meta.color : '#475569' }]}
                      >
                        {meta.label}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.timelineCard}>
            <View style={styles.timelineHeader}>
              <ShieldCheck size={18} color="#2563EB" />
              <Text style={styles.sectionTitle}>Status Timeline</Text>
            </View>

            <View style={styles.timeline}>
              {steps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const isLast = index === steps.length - 1;

                return (
                  <View key={step.key} style={styles.timelineItem}>
                    <View style={styles.timelineLeft}>
                      <View style={styles.timelineDot}>
                        {isCompleted ? (
                          <CheckCircle2 size={24} color="#2563EB" />
                        ) : (
                          <Circle size={24} color="#CBD5E1" />
                        )}
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.timelineLine,
                            index < currentStepIndex ? styles.lineCompleted : styles.linePending,
                          ]}
                        />
                      )}
                    </View>
                    <View style={styles.timelineRight}>
                      <Text style={[styles.stepTitle, isCompleted ? styles.textActive : styles.textInactive]}>
                        {step.label}
                      </Text>
                      <Text style={styles.stepDescription}>{step.description}</Text>
                      {isCurrent && (
                        <View style={styles.currentBadge}>
                          <Text style={styles.currentBadgeText}>Current status</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 14,
    color: '#64748B',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  heroCard: {
    borderRadius: 28,
    padding: 20,
    marginBottom: 18,
  },
  controlCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 14px 26px rgba(15, 23, 42, 0.06)' }
      : {
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.06,
          shadowRadius: 18,
        }),
    elevation: 3,
  },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 14px 26px rgba(15, 23, 42, 0.06)' }
      : {
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.06,
          shadowRadius: 18,
        }),
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  cardTitleBlock: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  ticketId: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  metaGrid: {
    gap: 10,
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },
  detailText: {
    fontSize: 13,
    color: '#334155',
    marginLeft: 8,
    fontWeight: '600',
  },
  descriptionContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.75)',
    padding: 14,
    borderRadius: 16,
  },
  inlineIcon: {
    marginTop: 2,
  },
  descriptionText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
    marginLeft: 8,
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionCaption: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
  },
  statusPickerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statusOption: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: '800',
  },
  timeline: {
    marginLeft: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 102,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    zIndex: 1,
    backgroundColor: '#FFFFFF',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginVertical: -4,
  },
  lineCompleted: {
    backgroundColor: '#2563EB',
  },
  linePending: {
    backgroundColor: '#CBD5E1',
  },
  timelineRight: {
    flex: 1,
    paddingBottom: 22,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  textActive: {
    color: '#0F172A',
  },
  textInactive: {
    color: '#94A3B8',
  },
  stepDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 10,
  },
  currentBadge: {
    backgroundColor: '#DBEAFE',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  currentBadgeText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 18,
  },
  backToListButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
  },
  backToListText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
