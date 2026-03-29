import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { ArrowLeft, CheckCircle } from 'lucide-react-native';
import { useReportStore } from '../store/reportStore';

const ISSUE_TYPES = [
  { label: 'Power Outage', value: 'power', title: 'Power outage' },
  { label: 'Voltage Fluctuation', value: 'voltage', title: 'Voltage fluctuation' },
  { label: 'Water Leak', value: 'water_leak', title: 'Water leak' },
  { label: 'Water Shortage', value: 'water_shortage', title: 'Water shortage' },
  { label: 'Internet Down', value: 'internet', title: 'Internet outage' },
  { label: 'Street Light Fault', value: 'street_light', title: 'Street light fault' },
  { label: 'Transformer Fault', value: 'transformer', title: 'Transformer fault' },
  { label: 'Drainage Problem', value: 'drainage', title: 'Drainage problem' },
  { label: 'Other', value: 'custom', title: 'Custom issue' },
] as const;

const SCOPES = [
  { label: 'Apartment / Unit', value: 'unit' },
  { label: 'Building Only', value: 'building' },
  { label: 'Entire Estate', value: 'estate' },
  { label: 'Street / Block', value: 'street' },
  { label: 'Neighborhood', value: 'neighborhood' },
  { label: 'Town / Area', value: 'area' },
  { label: 'Other', value: 'custom' },
] as const;

const toTitleCase = (value: string) =>
  value
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

export const ReportIssueScreen = ({ navigation }: any) => {
  const { addReport, loading } = useReportStore();
  const [type, setType] = useState('power');
  const [scope, setScope] = useState('building');
  const [customType, setCustomType] = useState('');
  const [customScope, setCustomScope] = useState('');
  const [description, setDescription] = useState('');

  const selectedIssueType = useMemo(
    () => ISSUE_TYPES.find((item) => item.value === type),
    [type]
  );

  const resolvedTitle = useMemo(() => {
    if (type === 'custom') {
      return customType.trim() ? toTitleCase(customType) : 'Custom issue';
    }

    return selectedIssueType?.title ?? 'Reported issue';
  }, [customType, selectedIssueType, type]);

  const resolvedType = type === 'custom' ? customType.trim().toLowerCase() : type;
  const resolvedScope = scope === 'custom' ? customScope.trim().toLowerCase() : scope;

  const handleSubmit = async () => {
    if (type === 'custom' && !customType.trim()) {
      Alert.alert('Issue type required', 'Please enter a custom issue type.');
      return;
    }

    if (scope === 'custom' && !customScope.trim()) {
      Alert.alert('Scope required', 'Please enter a custom scope.');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Description required', 'Please describe the outage before submitting.');
      return;
    }

    try {
      const report = await addReport({
        title: resolvedTitle,
        type: resolvedType,
        scope: resolvedScope,
        description,
      });

      Alert.alert('Report submitted', `Ticket #${report.id} has been created successfully.`, [
        {
          text: 'Track report',
          onPress: () => navigation.navigate('ReportDetails', { reportId: report.id }),
        },
      ]);

      setType('power');
      setScope('building');
      setCustomType('');
      setCustomScope('');
      setDescription('');
    } catch (error) {
      Alert.alert('Submission failed', 'Could not submit your report. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <ArrowLeft color="#0F172A" size={22} />
            </TouchableOpacity>
            <View style={styles.headerText}>
              <Text style={styles.title}>Report Issue</Text>
              <Text style={styles.subtitle}>Create a new outage ticket in a few seconds.</Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Issue Type</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={type} onValueChange={(itemValue) => setType(itemValue)}>
                  {ISSUE_TYPES.map((item) => (
                    <Picker.Item key={item.value} label={item.label} value={item.value} />
                  ))}
                </Picker>
              </View>
            </View>

            {type === 'custom' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Custom Issue Type</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Sewage backup"
                  placeholderTextColor="#94A3B8"
                  value={customType}
                  onChangeText={setCustomType}
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Scope</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={scope} onValueChange={(itemValue) => setScope(itemValue)}>
                  {SCOPES.map((item) => (
                    <Picker.Item key={item.value} label={item.label} value={item.value} />
                  ))}
                </Picker>
              </View>
            </View>

            {scope === 'custom' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Custom Scope</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Gate B cluster"
                  placeholderTextColor="#94A3B8"
                  value={customScope}
                  onChangeText={setCustomScope}
                />
              </View>
            )}

            <View style={styles.previewBox}>
              <Text style={styles.previewLabel}>Ticket title preview</Text>
              <Text style={styles.previewValue}>{resolvedTitle}</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Describe what happened, when it started, and who is affected."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={5}
                value={description}
                onChangeText={setDescription}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Submit Report</Text>
                  <CheckCircle color="#FFF" size={18} />
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
  },
  formCard: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#0F172A',
  },
  previewBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 22,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: '#2563EB',
    marginBottom: 6,
  },
  previewValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  textArea: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    fontSize: 15,
    color: '#0F172A',
    minHeight: 140,
  },
  submitButton: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
});
