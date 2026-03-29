import React, { useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReportDetailsScreen } from './src/screens/ReportDetailsScreen';
import { ReportIssueScreen } from './src/screens/ReportIssueScreen';
import { ReportsListScreen } from './src/screens/ReportsListScreen';

type ScreenName = 'ReportsList' | 'ReportIssue' | 'ReportDetails';

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('ReportsList');
  const [reportId, setReportId] = useState<string | null>(null);

  const navigate = (target: ScreenName, params?: { reportId?: string }) => {
    if (target === 'ReportDetails' && params?.reportId) {
      setReportId(params.reportId);
    }
    setScreen(target);
  };

  const reportsListNavigation = useMemo(
    () => ({
      navigate,
    }),
    []
  );

  const sharedNavigation = useMemo(
    () => ({
      goBack: () => setScreen('ReportsList'),
      navigate,
    }),
    []
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {screen === 'ReportsList' && <ReportsListScreen navigation={reportsListNavigation} />}
      {screen === 'ReportIssue' && <ReportIssueScreen navigation={sharedNavigation} />}
      {screen === 'ReportDetails' && reportId && (
        <ReportDetailsScreen navigation={sharedNavigation} route={{ params: { reportId } }} />
      )}
    </SafeAreaProvider>
  );
}
