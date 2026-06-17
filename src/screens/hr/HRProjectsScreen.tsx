import React, { useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, FlatList,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import AnimatedOrbs from "../../components/AnimatedOrbs";

const ACCENT = "#0343a8";

const HRProjectsScreen = () => {
  const navigation = useNavigation<any>();
  const projects = useSelector((state: RootState) => state.project?.list ?? []);
  const loading = useSelector((state: RootState) => state.project?.loading ?? false);
  const [selectedStatus, setSelectedStatus] = useState("all");

  const statuses = [
    { id: "all", label: "All", icon: "briefcase", color: ACCENT },
    { id: "active", label: "Active", icon: "play-circle", color: "#22C55E" },
    { id: "completed", label: "Completed", icon: "check-circle", color: "#3B82F6" },
    { id: "on-hold", label: "On Hold", icon: "pause-circle", color: "#FBC824" },
  ];

  const projectData = projects.map((project: any) => ({
    id: project.id,
    name: project.name || "Project",
    status: project.status?.toLowerCase() || "active",
    progress: project.progress || 75,
    team: project.team || 5,
    deadline: project.deadline || "2026-07-15",
  }));

  const filteredProjects = projectData.filter(
    (project) => selectedStatus === "all" || project.status === selectedStatus
  );

  const StatusColor = (status: string) => {
    switch (status) {
      case "active":
        return { bg: "rgba(34, 197, 94, 0.2)", text: "#22C55E", light: "rgba(34, 197, 94, 0.15)" };
      case "completed":
        return { bg: "rgba(59, 130, 246, 0.2)", text: "#3B82F6", light: "rgba(59, 130, 246, 0.15)" };
      case "on-hold":
        return { bg: "rgba(251, 191, 36, 0.2)", text: "#FBC824", light: "rgba(251, 191, 36, 0.15)" };
      default:
        return { bg: "rgba(3, 67, 168, 0.2)", text: ACCENT, light: "rgba(3, 67, 168, 0.15)" };
    }
  };

  const ProjectRowCard = ({ project }: any) => {
    const colors = StatusColor(project.status);
    return (
      <TouchableOpacity 
        style={styles.rowCard}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={["rgba(3,67,168,0.08)", "rgba(3,67,168,0.03)"]}
          style={StyleSheet.absoluteFill}
        />

        {/* Left Section - Project Info */}
        <View style={styles.leftSection}>
          {/* Project Icon */}
          <View style={[styles.projectIcon, { backgroundColor: colors.light }]}>
            <MaterialCommunityIcons
              name="briefcase-outline"
              size={18}
              color={colors.text}
            />
          </View>

          {/* Project Details */}
          <View style={styles.projectInfo}>
            <Text style={styles.projectName} numberOfLines={1}>
              {project.name}
            </Text>
            <View style={styles.projectMeta}>
              <View style={styles.metaItem}>
                <MaterialCommunityIcons name="account-group" size={12} color="#9E9E9E" />
                <Text style={styles.metaText}>{project.team} team</Text>
              </View>
              <View style={styles.metaDot} />
              <View style={styles.metaItem}>
                <MaterialCommunityIcons name="calendar-outline" size={12} color="#9E9E9E" />
                <Text style={styles.metaText}>
                  {new Date(project.deadline).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Right Section - Status & Progress */}
        <View style={styles.rightSection}>
          {/* Status Badge */}
          <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
            <View style={[styles.statusDot, { backgroundColor: colors.text }]} />
            <Text style={[styles.statusText, { color: colors.text }]}>
              {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
            </Text>
          </View>

          {/* Progress */}
          <View style={styles.progressWrapper}>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  { 
                    width: `${project.progress}%`,
                    backgroundColor: colors.text,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressLabel, { color: colors.text }]}>
              {project.progress}%
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#000a1a", "#000814", "#0D0D0D"]}
        style={StyleSheet.absoluteFill}
      />
      <AnimatedOrbs color={ACCENT} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.getParent()?.dispatch(DrawerActions.openDrawer())}
          style={styles.menuBtn}
        >
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Projects</Text>
          <Text style={styles.headerSubtitle}>
            {filteredProjects.length} {selectedStatus === "all" ? "total" : selectedStatus}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{filteredProjects.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={[styles.centerContainer, { backgroundColor: "transparent" }]}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={{ color: "#FFFFFF", marginTop: 12 }}>Loading projects...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {projectData.filter((p: any) => p.status === "active").length}
              </Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {projectData.filter((p: any) => p.status === "completed").length}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {projectData.reduce((sum: number, p: any) => sum + p.team, 0)}
              </Text>
              <Text style={styles.statLabel}>Members</Text>
            </View>
          </View>

          {/* Status Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {statuses.map((status) => (
              <TouchableOpacity
                key={status.id}
                style={[
                  styles.filterBtn,
                  selectedStatus === status.id && [
                    styles.filterBtnActive,
                    { borderColor: status.color, backgroundColor: `${status.color}25` },
                  ],
                ]}
                onPress={() => setSelectedStatus(status.id)}
              >
                <MaterialCommunityIcons
                  name={status.icon as any}
                  size={16}
                  color={
                    selectedStatus === status.id ? status.color : "#9E9E9E"
                  }
                />
                <Text
                  style={[
                    styles.filterBtnText,
                    selectedStatus === status.id && {
                      color: status.color,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {status.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Projects List */}
          {filteredProjects.length > 0 ? (
            <View style={styles.listContainer}>
              <FlatList
                data={filteredProjects}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => <ProjectRowCard project={item} />}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
              />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="briefcase-outline"
                size={60}
                color={ACCENT}
              />
              <Text style={styles.emptyTitle}>No Projects Found</Text>
              <Text style={styles.emptyText}>
                Try a different filter or create {"\n"} a new project to get started
              </Text>
            </View>
          )}

          {/* New Project Button */}
          <TouchableOpacity style={styles.newProjectBtn}>
            <LinearGradient
              colors={[ACCENT, "#0550c8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBtn}
            >
              <MaterialCommunityIcons
                name="plus-circle"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.newProjectBtnText}>Create New Project</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0D0D0D" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    zIndex: 2,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 12, color: "#9E9E9E", marginTop: 2 },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  badgeText: { fontSize: 14, fontWeight: "800", color: "#FFFFFF" },
  scroll: { paddingBottom: 40 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // Stats
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 20,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.2)",
    paddingVertical: 16,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: { fontSize: 20, fontWeight: "900", color: ACCENT, marginBottom: 4 },
  statLabel: { fontSize: 10, color: "#9E9E9E", fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.1)",
  },

  // Filter
  filterContainer: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 20,
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  filterBtnActive: {
    borderWidth: 1.5,
  },
  filterBtnText: { fontSize: 13, fontWeight: "500", color: "#9E9E9E" },

  // List
  listContainer: { paddingHorizontal: 16 },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.25)",
    overflow: "hidden",
  },
  leftSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  projectIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  projectInfo: { flex: 1 },
  projectName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  projectMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: { fontSize: 10, color: "#9E9E9E", fontWeight: "500" },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginHorizontal: 3,
  },

  // Right Section
  rightSection: {
    alignItems: "flex-end",
    gap: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },

  // Progress
  progressWrapper: {
    width: 80,
    gap: 3,
  },
  progressBg: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressLabel: {
    fontSize: 9,
    fontWeight: "700",
    textAlign: "right",
  },

  // Separator
  separator: {
    height: 8,
  },

  // Empty
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: "#9E9E9E",
    textAlign: "center",
    lineHeight: 18,
  },

  // New Project Button
  newProjectBtn: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
    overflow: "hidden",
    borderRadius: 12,
  },
  gradientBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  newProjectBtnText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
});

export default HRProjectsScreen;