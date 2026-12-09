import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Photo } from '../domain/models';
import { colors, font, radius, spacing } from '../theme';

const LIBELLES: Record<Photo['type'], string> = {
  avant: 'Avant',
  apres: 'Après',
  plaque: 'Plaque',
  autre: 'Autre',
};

export function PhotoThumb({ photo, onSupprimer }: { photo: Photo; onSupprimer?: () => void }) {
  return (
    <View style={styles.cellule}>
      <Image source={{ uri: photo.uri }} style={styles.image} accessibilityLabel={`Photo ${LIBELLES[photo.type]}`} />
      <View style={styles.legende}>
        <Text style={[font.caption, { color: colors.primary }]}>{LIBELLES[photo.type]}</Text>
      </View>
      {onSupprimer ? (
        <Pressable
          onPress={onSupprimer}
          accessibilityRole="button"
          accessibilityLabel={`Supprimer la photo ${LIBELLES[photo.type]}`}
          style={styles.supprimer}
          hitSlop={8}
        >
          <Ionicons name="close" size={22} color={colors.surface} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cellule: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  legende: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  supprimer: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
