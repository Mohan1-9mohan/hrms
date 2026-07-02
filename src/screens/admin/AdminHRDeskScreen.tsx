/**
 * AdminHRDeskScreen.tsx
 * Dark-themed admin helpdesk matching the app's admin aesthetic (image 2).
 * Hamburger menu opens the drawer. All ticket logic unchanged.
 *
 * CONFIRMED: PATCH /api/entities/TicketRequest/{id} — status, assigned_to, assigned_name, updated_by_name
 * ⚠️ UNVERIFIED: GET without email filter (admin all-tickets), agent list (hardcoded placeholder)
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ── Types ────────────────────────────────────────────────────────

interface ApiTicketRequest {
  id: string;
  ticket_code: string;
  title?: string;
  subject: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'assigned' | 'resolved' | 'closed';
  source?: string;
  assigned_to?: string;
  assigned_name?: string;
  employee_email: string;
  employee_name?: string;
  created_by: string;
  created_date?: string;
  updated_by_name?: string;
}

interface PatchTicketPayload {
  status?: ApiTicketRequest['status'];
  assigned_to?: string;
  assigned_name?: string;
  updated_by_name?: string;
}

interface Agent {
  email: string;
  name: string;
}

type FilterStatus = 'all' | 'open' | 'in_progress' | 'assigned' | 'resolved' | 'closed';

// ── Constants ────────────────────────────────────────────────────

const BASE_URL = 'https://hrms-backend-biit.onrender.com/api/entities';

const STATUS_OPTIONS: { label: string; value: ApiTicketRequest['status'] }[] = [
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Closed', value: 'closed' },
];

const FILTER_TABS: { label: string; value: FilterStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Assigned', value: 'assigned' },
  { label: 'Resolved', value: 'resolved' },
];

/** ⚠️ UNVERIFIED — replace with real agent endpoint */
const PLACEHOLDER_AGENTS: Agent[] = [
  { email: 'hr@hansvl.com', name: 'HR User' },
  { email: 'admin@hansvl.com', name: 'Admin User' },
];

// ── Theme ─────────────────────────────────────────────────────────
const ACCENT = '#910412';
const DARK_BG = '#0D0D0D';
const DARK_CARD = '#1A1A1A';
const DARK_CARD2 = '#222222';
const DARK_BORDER = 'rgba(145,4,18,0.3)';
const DARK_BORDER2 = 'rgba(255,255,255,0.08)';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#A0A0A0';
const TEXT_DIM = 'rgba(255,255,255,0.5)';

const PRIORITY_COLOR: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#10B981',
};

const STATUS_COLOR: Record<string, string> = {
  open: '#3B82F6',
  in_progress: '#8B5CF6',
  assigned: '#F59E0B',
  resolved: '#10B981',
  closed: '#6B7280',
};

// ── API ──────────────────────────────────────────────────────────

async function getAllTickets(): Promise<ApiTicketRequest[]> {
  const res = await fetch(`${BASE_URL}/TicketRequest`);
  if (!res.ok) throw new Error(`Failed to fetch tickets: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.data ?? [];
}

async function patchTicket(id: string, payload: PatchTicketPayload): Promise<ApiTicketRequest> {
  const res = await fetch(`${BASE_URL}/TicketRequest/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to update ticket: ${res.status}`);
  return res.json();
}

// ── Stats ─────────────────────────────────────────────────────────

interface AdminStats { total: number; open: number; inProgress: number; assigned: number; resolved: number; }

function deriveStats(tickets: ApiTicketRequest[]): AdminStats {
  return {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    assigned: tickets.filter(t => t.status === 'assigned').length,
    resolved: tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length,
  };
}

// ── Sub-components ────────────────────────────────────────────────

function StatCard({ label, value, color = ACCENT }: { label: string; value: number; color?: string }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '22' }]}>
      <Text style={[styles.badgeText, { color }]}>{text.replace('_', ' ')}</Text>
    </View>
  );
}

function SimplePicker({ label, options, selectedValue, onSelect }: {
  label: string;
  options: { label: string; value: string }[];
  selectedValue: string;
  onSelect: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find(o => o.value === selectedValue);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity style={styles.pickerButton} onPress={() => setOpen(v => !v)} activeOpacity={0.7}>
        <Text style={styles.pickerButtonText}>{selected?.label ?? 'Select…'}</Text>
        <Text style={styles.pickerChevron}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={styles.pickerDropdown}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.pickerOption, opt.value === selectedValue && styles.pickerOptionSelected]}
              onPress={() => { onSelect(opt.value); setOpen(false); }}>
              <Text style={[styles.pickerOptionText, opt.value === selectedValue && styles.pickerOptionTextSelected]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────

interface EditState {
  status: ApiTicketRequest['status'];
  assigned_to: string;
  assigned_name: string;
  note: string;
}

export default function AdminHRDeskScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const user = useSelector((state: any) => state.auth?.user);
  const adminName: string = user?.name ?? user?.full_name ?? 'Admin User';

  const [tickets, setTickets] = useState<ApiTicketRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [selectedTicket, setSelectedTicket] = useState<ApiTicketRequest | null>(null);
  const [editState, setEditState] = useState<EditState>({ status: 'open', assigned_to: '', assigned_name: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const fetchTickets = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await getAllTickets();
      data.sort((a, b) => {
        const order = ['open', 'in_progress', 'assigned', 'resolved', 'closed'];
        const diff = order.indexOf(a.status) - order.indexOf(b.status);
        if (diff !== 0) return diff;
        return (b.created_date ?? '').localeCompare(a.created_date ?? '');
      });
      setTickets(data);
    } catch (err: any) {
      if (!silent) Alert.alert('Error', 'Could not load tickets.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);
  const onRefresh = useCallback(() => { setRefreshing(true); fetchTickets(true); }, [fetchTickets]);

  const filtered = activeFilter === 'all' ? tickets : tickets.filter(t => t.status === activeFilter);
  const stats = deriveStats(tickets);

  const openEdit = (ticket: ApiTicketRequest) => {
    setSelectedTicket(ticket);
    setEditState({ status: ticket.status, assigned_to: ticket.assigned_to ?? '', assigned_name: ticket.assigned_name ?? '', note: '' });
    setEditError('');
  };

  const closeEdit = () => { if (saving) return; setSelectedTicket(null); setEditError(''); };

  const handleSave = async () => {
    if (!selectedTicket) return;
    setSaving(true);
    setEditError('');
    try {
      const updated = await patchTicket(selectedTicket.id, {
        status: editState.status,
        assigned_to: editState.assigned_to || undefined,
        assigned_name: editState.assigned_name || undefined,
        updated_by_name: adminName,
      });
      setTickets(prev => prev.map(t => t.id === updated.id ? { ...t, ...updated } : t));
      setSelectedTicket(null);
      Alert.alert('Updated', `Ticket ${selectedTicket.ticket_code} updated.`);
    } catch (err: any) {
      setEditError(err?.message ?? 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickResolve = (ticket: ApiTicketRequest) => {
    Alert.alert('Mark as Resolved', `Resolve "${ticket.subject}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Resolve', onPress: async () => {
          try {
            const updated = await patchTicket(ticket.id, { status: 'resolved', updated_by_name: adminName });
            setTickets(prev => prev.map(t => t.id === updated.id ? { ...t, ...updated } : t));
          } catch { Alert.alert('Error', 'Could not resolve ticket.'); }
        },
      },
    ]);
  };

  const agentOptions = [
    { label: 'Unassigned', value: '' },
    ...PLACEHOLDER_AGENTS.map(a => ({ label: a.name, value: a.email })),
  ];

  const renderTicket = (ticket: ApiTicketRequest) => (
    <TouchableOpacity key={ticket.id} style={styles.ticketCard} onPress={() => openEdit(ticket)} activeOpacity={0.75}>
      <View style={styles.ticketTop}>
        <View style={styles.ticketTopLeft}>
          <Text style={styles.ticketCode}>{ticket.ticket_code}</Text>
          <Badge text={ticket.status} color={STATUS_COLOR[ticket.status] ?? '#6B7280'} />
        </View>
        <Badge text={ticket.priority} color={PRIORITY_COLOR[ticket.priority] ?? '#6B7280'} />
      </View>
      <Text style={styles.ticketSubject} numberOfLines={2}>{ticket.subject}</Text>
      <View style={styles.ticketMeta}>
        <Text style={styles.ticketMetaText}>{ticket.category} · {ticket.employee_name ?? ticket.employee_email}</Text>
        {ticket.assigned_name ? <Text style={styles.assignedTo}>→ {ticket.assigned_name}</Text> : null}
      </View>
      <View style={styles.ticketActions}>
        <TouchableOpacity style={styles.actionButtonPrimary} onPress={() => openEdit(ticket)} activeOpacity={0.8}>
          <Text style={styles.actionButtonPrimaryText}>Assign / Update</Text>
        </TouchableOpacity>
        {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
          <TouchableOpacity style={styles.actionButtonSecondary} onPress={() => handleQuickResolve(ticket)} activeOpacity={0.8}>
            <Text style={styles.actionButtonSecondaryText}>✓ Resolve</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Dark gradient background */}
      <LinearGradient colors={['#1a0000', '#0D0D0D', '#0D0D0D']} style={StyleSheet.absoluteFill} />

      {/* Header with hamburger */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.hamburger}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          activeOpacity={0.7}>
          <MaterialCommunityIcons name="menu" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>HR Desk</Text>
          <Text style={styles.headerSub}>Admin · All Tickets</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.onlineDot} />
        </View>
      </View>

      {/* Stat cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll} contentContainerStyle={styles.statsContent}>
        <StatCard label="Total" value={stats.total} color={ACCENT} />
        <StatCard label="Open" value={stats.open} color="#3B82F6" />
        <StatCard label="In Progress" value={stats.inProgress} color="#8B5CF6" />
        <StatCard label="Assigned" value={stats.assigned} color="#F59E0B" />
        <StatCard label="Resolved" value={stats.resolved} color="#10B981" />
      </ScrollView>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabsContent}>
        {FILTER_TABS.map(tab => (
          <TouchableOpacity
            key={tab.value}
            style={[styles.tab, activeFilter === tab.value && styles.tabActive]}
            onPress={() => setActiveFilter(tab.value)}
            activeOpacity={0.7}>
            <Text style={[styles.tabText, activeFilter === tab.value && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Ticket list */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>Loading tickets…</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
          showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🎫</Text>
              <Text style={styles.emptyTitle}>No tickets here</Text>
              <Text style={styles.emptySubtitle}>
                {activeFilter === 'all' ? 'No support tickets yet.' : `No "${activeFilter.replace('_', ' ')}" tickets.`}
              </Text>
            </View>
          ) : (
            filtered.map(renderTicket)
          )}
        </ScrollView>
      )}

      {/* Edit modal — dark sheet */}
      <Modal visible={!!selectedTicket} animationType="slide" transparent onRequestClose={closeEdit}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {selectedTicket && (
            <View style={styles.modalSheet}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Update Ticket</Text>
                  <Text style={styles.modalSubtitle}>{selectedTicket.ticket_code}</Text>
                </View>
                <TouchableOpacity onPress={closeEdit} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                  <MaterialCommunityIcons name="close" size={22} color={TEXT_SECONDARY} />
                </TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {/* Ticket summary */}
                <View style={styles.summaryBox}>
                  <Text style={styles.summarySubject} numberOfLines={2}>{selectedTicket.subject}</Text>
                  <Text style={styles.summaryMeta}>{selectedTicket.category} · {selectedTicket.employee_name ?? selectedTicket.employee_email}</Text>
                  <Text style={styles.summaryDescription} numberOfLines={4}>{selectedTicket.description}</Text>
                </View>

                <SimplePicker label="Status" options={STATUS_OPTIONS} selectedValue={editState.status}
                  onSelect={val => setEditState(s => ({ ...s, status: val as ApiTicketRequest['status'] }))} />

                {/* ⚠️ agent list is placeholder */}
                <SimplePicker label="Assign To" options={agentOptions} selectedValue={editState.assigned_to}
                  onSelect={val => {
                    const agent = PLACEHOLDER_AGENTS.find(a => a.email === val);
                    setEditState(s => ({ ...s, assigned_to: val, assigned_name: agent?.name ?? '' }));
                  }} />

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Internal Note <Text style={styles.fieldLabelHint}>(UI only)</Text></Text>
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Add a note…"
                    placeholderTextColor={TEXT_DIM}
                    value={editState.note}
                    onChangeText={val => setEditState(s => ({ ...s, note: val }))}
                    multiline numberOfLines={3} textAlignVertical="top" />
                </View>

                {editError ? <Text style={styles.formError}>{editError}</Text> : null}

                <TouchableOpacity
                  style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                  onPress={handleSave} disabled={saving} activeOpacity={0.85}>
                  {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
                </TouchableOpacity>
                <View style={{ height: 32 }} />
              </ScrollView>
            </View>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: DARK_BG },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: DARK_BORDER,
    backgroundColor: 'rgba(145,4,18,0.08)',
  },
  hamburger: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(145,4,18,0.2)',
    borderWidth: 1,
    borderColor: DARK_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, paddingHorizontal: 14 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: TEXT_PRIMARY },
  headerSub: { fontSize: 12, color: ACCENT, fontWeight: '600', marginTop: 2 },
  headerRight: { width: 38, alignItems: 'flex-end' },
  onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#00C853', borderWidth: 2, borderColor: DARK_BG },

  // Stats
  statsScroll: { flexGrow: 0, borderBottomWidth: 1, borderBottomColor: DARK_BORDER2 },
  statsContent: { paddingHorizontal: 12, paddingVertical: 12, gap: 10 },
  statCard: {
    width: 90,
    backgroundColor: DARK_CARD,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: DARK_BORDER2,
  },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 10, color: TEXT_SECONDARY, textAlign: 'center', marginTop: 4 },

  // Filter tabs
  tabsScroll: { flexGrow: 0, borderBottomWidth: 1, borderBottomColor: DARK_BORDER2 },
  tabsContent: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  tab: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    backgroundColor: DARK_CARD, borderWidth: 1, borderColor: DARK_BORDER2,
  },
  tabActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  tabText: { fontSize: 13, color: TEXT_SECONDARY, fontWeight: '500' },
  tabTextActive: { color: '#FFF', fontWeight: '600' },

  // List
  list: { flex: 1 },
  listContent: { padding: 16, gap: 12 },

  // Ticket card
  ticketCard: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: DARK_BORDER2,
  },
  ticketTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  ticketTopLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ticketCode: { fontSize: 12, fontWeight: '700', color: ACCENT },
  ticketSubject: { fontSize: 15, fontWeight: '600', color: TEXT_PRIMARY, marginBottom: 6 },
  ticketMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  ticketMetaText: { fontSize: 12, color: TEXT_SECONDARY },
  assignedTo: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  ticketActions: { flexDirection: 'row', gap: 8 },
  actionButtonPrimary: { flex: 1, backgroundColor: ACCENT, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  actionButtonPrimaryText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  actionButtonSecondary: { borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14, alignItems: 'center', borderWidth: 1, borderColor: '#10B981' },
  actionButtonSecondaryText: { color: '#10B981', fontWeight: '600', fontSize: 13 },

  // Badge
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },

  // Empty / loading
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: TEXT_SECONDARY, fontSize: 14 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: TEXT_PRIMARY },
  emptySubtitle: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', paddingHorizontal: 30 },

  // Modal — dark sheet
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: DARK_CARD,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '92%',
    borderTopWidth: 1,
    borderColor: DARK_BORDER,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  modalSubtitle: { fontSize: 13, color: ACCENT, fontWeight: '600', marginTop: 2 },

  summaryBox: {
    backgroundColor: DARK_CARD2,
    borderRadius: 10, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: DARK_BORDER2,
  },
  summarySubject: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 4 },
  summaryMeta: { fontSize: 12, color: TEXT_SECONDARY, marginBottom: 8 },
  summaryDescription: { fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 19 },

  // Form
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  fieldLabelHint: { fontSize: 11, fontWeight: '400', color: '#F59E0B', textTransform: 'none' },
  input: {
    borderWidth: 1, borderColor: DARK_BORDER2, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 15, color: TEXT_PRIMARY, backgroundColor: DARK_CARD2,
  },
  textarea: { height: 90, paddingTop: 11 },
  pickerButton: {
    borderWidth: 1, borderColor: DARK_BORDER2, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: DARK_CARD2,
  },
  pickerButtonText: { fontSize: 15, color: TEXT_PRIMARY },
  pickerChevron: { fontSize: 11, color: TEXT_SECONDARY },
  pickerDropdown: {
    borderWidth: 1, borderColor: DARK_BORDER2, borderRadius: 10,
    marginTop: 4, overflow: 'hidden', backgroundColor: DARK_CARD2,
  },
  pickerOption: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: DARK_BORDER2 },
  pickerOptionSelected: { backgroundColor: 'rgba(145,4,18,0.2)' },
  pickerOptionText: { fontSize: 15, color: TEXT_PRIMARY },
  pickerOptionTextSelected: { color: ACCENT, fontWeight: '600' },

  formError: { color: '#EF4444', fontSize: 13, marginBottom: 12 },
  saveButton: { backgroundColor: ACCENT, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 4 },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});