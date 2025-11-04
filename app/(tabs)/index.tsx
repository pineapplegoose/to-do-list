
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useConvex, useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../components/ThemeContext';
import { lightTheme, darkTheme } from '../../styles/theme';

export default function TodoScreen() {
  const convex = useConvex();
  const { isDark, toggleTheme } = useTheme();
  const theme = isDark ? darkTheme : lightTheme;

  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [userId, setUserId] = useState<string>('user_default');
  const [editingId, setEditingId] = useState<string | null>(null);

  const todos = useQuery(api.todos.getTodos, { userId, filter }) || [];
  const stats = useQuery(api.todos.getTodoStats, { userId }) || { total: 0, completed: 0, active: 0, high: 0 };

  const createTodo = useMutation(api.todos.createTodo);
  const updateTodo = useMutation(api.todos.updateTodo);
  const deleteTodo = useMutation(api.todos.deleteTodo);
  const toggleTodoMutation = useMutation(api.todos.toggleTodo);
  const deleteCompleted = useMutation(api.todos.deleteCompleted);

  const handleAddTodo = async () => {
    if (!inputValue.trim()) return;

    try {
      await createTodo({
        userId,
        text: inputValue.trim(),
        priority: 'medium',
      });
      setInputValue('');
    } catch (error) {
      console.error('Failed to create todo:', error);
    }
  };

  const handleToggleTodo = async (todoId: any) => {
    try {
      await toggleTodoMutation({ todoId });
    } catch (error) {
      console.error('Failed to toggle todo:', error);
    }
  };

  const handleDeleteTodo = async (todoId: any) => {
    try {
      await deleteTodo({ todoId });
    } catch (error) {
      console.error('Failed to delete todo:', error);
    }
  };

  const handleUpdateTodo = async (todoId: any, text: string) => {
    if (!text.trim()) return;

    try {
      await updateTodo({ todoId, text: text.trim() });
      setEditingId(null);
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const renderTodoItem = ({ item }: any) => (
    <View
      style={[
        styles.todoItem,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      <TouchableOpacity
        onPress={() => handleToggleTodo(item._id)}
        style={styles.checkbox}
      >
        {item.completed ? (
          <MaterialCommunityIcons name="check-circle" size={24} color={theme.success} />
        ) : (
          <MaterialCommunityIcons name="circle-outline" size={24} color={theme.subtext} />
        )}
      </TouchableOpacity>

      {editingId === item._id ? (
        <TextInput
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
              backgroundColor: theme.bg,
            },
          ]}
          defaultValue={item.text}
          autoFocus
          onEndEditing={(e) => {
            const text = (e.nativeEvent.text || '').trim();
            if (text) {
              handleUpdateTodo(item._id, text);
            } else {
              setEditingId(null);
            }
          }}
        />
      ) : (
        <TouchableOpacity
          onPress={() => setEditingId(item._id)}
          style={styles.textContainer}
        >
          <Text
            style={[
              styles.todoText,
              {
                color: item.completed ? theme.subtext : theme.text,
                textDecorationLine: item.completed ? 'line-through' : 'none',
              },
            ]}
          >
            {item.text}
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={() => handleDeleteTodo(item._id)}
        style={styles.deleteBtn}
      >
        <MaterialCommunityIcons name="delete" size={20} color={theme.error} />
      </TouchableOpacity>
    </View>
  );

  if (!todos || !stats) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>TaskFlow</Text>
            <Text style={[styles.subtitle, { color: theme.subtext }]}>
              Stay organized and productive
            </Text>
          </View>
          <TouchableOpacity
            onPress={toggleTheme}
            style={[
              styles.themeBtn,
              { backgroundColor: isDark ? '#334155' : '#FFFFFF' },
            ]}
          >
            {isDark ? (
              <MaterialCommunityIcons name="white-balance-sunny" size={24} color="#FBBF24" />
            ) : (
              <MaterialCommunityIcons name="moon-waning-crescent" size={24} color="#64748B" />
            )}
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          {[
            { label: 'Total', value: stats.total, color: theme.primary },
            { label: 'Active', value: stats.active, color: theme.warning },
            { label: 'Done', value: stats.completed, color: theme.success },
          ].map((stat) => (
            <View
              key={stat.label}
              style={[
                styles.statCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.statLabel, { color: theme.subtext }]}>
                {stat.label}
              </Text>
              <Text
                style={[styles.statValue, { color: stat.color }]}
              >
                {stat.value}
              </Text>
            </View>
          ))}
        </View>

        {/* Input */}
        <View
          style={[
            styles.inputContainer,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <TextInput
            style={[
              styles.input,
              { color: theme.text, borderColor: theme.border },
            ]}
            placeholder="Add a new task..."
            placeholderTextColor={theme.subtext}
            value={inputValue}
            onChangeText={setInputValue}
            onSubmitEditing={handleAddTodo}
          />
          <TouchableOpacity
            onPress={handleAddTodo}
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
          >
            <MaterialCommunityIcons name="plus" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Filter */}
        <View style={styles.filterContainer}>
          {(['all', 'active', 'completed'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterBtn,
                {
                  backgroundColor:
                    filter === f ? theme.primary : theme.card,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color:
                      filter === f ? 'white' : theme.text,
                  },
                ]}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Todo List */}
        {todos.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: theme.subtext }]}>
              {todos.length === 0
                ? '✨ No tasks yet. Add one to get started!'
                : `🎉 No ${filter} tasks. Great job!`}
            </Text>
          </View>
        ) : (
          <FlatList
            scrollEnabled={false}
            data={todos}
            keyExtractor={(item) => item._id}
            renderItem={renderTodoItem}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            contentContainerStyle={styles.listContent}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  themeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 14,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  todoText: {
    fontSize: 14,
    fontWeight: '500',
  },
  deleteBtn: {
    padding: 8,
  },
  emptyState: {
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  listContent: {
    gap: 8,
  },
});