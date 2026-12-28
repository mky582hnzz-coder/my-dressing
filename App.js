
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  SafeAreaView, Image, TextInput, Alert, StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

const CREAM = '#FFFAF3';
const INK = '#292321';
const PINK = '#FF496C';
const CORAL = '#FF6848';
const YELLOW = '#FFD83D';
const BERRY = '#E94450';
const BABY = '#F28BC0';

const CATEGORIES = [
  { name: 'Hauts', icon: 'shirt-outline', color: PINK },
  { name: 'Bas', icon: 'layers-outline', color: YELLOW },
  { name: 'Chaussures', icon: 'footsteps-outline', color: CORAL },
  { name: 'Vestes', icon: 'shirt-outline', color: BABY },
  { name: 'Accessoires', icon: 'bag-outline', color: BERRY },
];

const INITIAL_ITEMS = [];

export default function App() {
  const [tab, setTab] = useState('Composer');
  const [category, setCategory] = useState('Tous');
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [outfit, setOutfit] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [photoUri, setPhotoUri] = useState(null);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Hauts');

  const choosePhoto = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Galerie', 'Autorise l’accès à tes photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const addClothing = () => {
    if (!photoUri || !newName.trim()) {
      Alert.alert('Il manque quelque chose !', 'Ajoute une photo et un nom.');
      return;
    }

    const newItem = {
      id: Date.now(),
      name: newName.trim(),
      category: newCategory,
      originalImage: photoUri,
      cutoutImage: null,
      image: photoUri,
    };

    setItems(previous => [newItem, ...previous]);
    setPhotoUri(null);
    setNewName('');
    Alert.alert('Trop joli !', 'Ton vêtement a rejoint ton dressing 🍒');
  };

  const addToLook = item => {
    setOutfit(previous =>
      previous.some(piece => piece.id === item.id)
        ? previous
        : [...previous, item]
    );
  };

  const removeFromLook = id => {
    setOutfit(previous => previous.filter(item => item.id !== id));
  };
  const deleteItem = id => {
  Alert.alert(
    'Supprimer ce vêtement ?',
    'Cette action retirera définitivement cet article de ton dressing.',
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          setItems(previous => previous.filter(item => item.id !== id));
          setOutfit(previous => previous.filter(item => item.id !== id));
          setFavorites(previous =>
            previous.map(look => ({
              ...look,
              items: look.items.filter(item => item.id !== id),
            }))
          );
        },
      },
    ]
  );
};

  const saveLook = () => {
    if (!outfit.length) {
      Alert.alert('Ton look est vide !', 'Choisis quelques pièces.');
      return;
    }

    setFavorites(previous => [
      { id: Date.now(), name: 'Look ' + (previous.length + 1), items: [...outfit] },
      ...previous,
    ]);
    Alert.alert('Look sauvegardé !', 'Rendez-vous dans tes favoris ❤️');
  };

  const editLook = look => {
    setOutfit([...look.items]);
    setTab('Composer');
  };

  const iconFor = name =>
    CATEGORIES.find(cat => cat.name === name)?.icon || 'shirt-outline';

  const colorFor = name =>
    CATEGORIES.find(cat => cat.name === name)?.color || PINK;

  function ClothingImage({ item, size = 110 }) {
    const uri = item.cutoutImage || item.originalImage || item.image;

    return (
      <View style={[styles.clothingImage, { width: size, height: size }]}>
        {uri ? (
          <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
        ) : (
          <Ionicons name={iconFor(item.category)} size={size * 0.42} color={PINK} />
        )}
      </View>
    );
  }

  const filteredItems = category === 'Tous'
    ? items
    : items.filter(item => item.category === category);

  const SectionTitle = ({ small, title, right }) => (
    <View style={styles.sectionHeading}>
      <View>
        <Text style={styles.eyebrow}>{small}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {right ? <Text style={styles.counter}>{right}</Text> : null}
    </View>
  );

  const renderComposer = () => (
    <>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroKicker}>TON STYLE, TON TERRAIN DE JEU</Text>
            <Text style={styles.heroSerif}>Allons voir ton</Text>
            <Text style={styles.heroBig}>DRESSING</Text>
          </View>
          <View style={styles.heroCherry}>
            <Text style={styles.cherryText}>🍒</Text>
          </View>
        </View>
      </View>

      <SectionTitle
        small="01 / TON LOOK"
        title="On compose !"
        right={`${outfit.length} PIÈCES`}
      />

      <View style={styles.lookBoard}>
        {outfit.length === 0 ? (
          <View style={styles.emptyLook}>
            <View style={styles.emptyIcon}>
              <Ionicons name="sparkles" size={30} color={PINK} />
            </View>
            <Text style={styles.emptyTitle}>À toi de jouer !</Text>
            <Text style={styles.emptyText}>Choisis tes pièces juste en dessous.</Text>
          </View>
        ) : (
          <View style={styles.lookGrid}>
            {outfit.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.lookPiece}
                onPress={() => removeFromLook(item.id)}
              >
                <ClothingImage item={item} size={100} />
                <Text style={styles.pieceName} numberOfLines={1}>{item.name}</Text>
                <View style={styles.removeCircle}>
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {outfit.length > 0 && (
          <TouchableOpacity onPress={() => setOutfit([])} style={styles.clearButton}>
            <Text style={styles.clearText}>TOUT EFFACER ×</Text>
          </TouchableOpacity>
        )}
      </View>

      <SectionTitle small="02 / PIOCHE DANS TON DRESSING" title="Mes vêtements" />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        <TouchableOpacity
          onPress={() => setCategory('Tous')}
          style={[styles.categoryBubble, { backgroundColor: BABY }]}
        >
          <Text style={styles.categoryAll}>ALL</Text>
          <Text style={styles.categoryWhite}>Tout</Text>
          {category === 'Tous' && <View style={styles.bubbleDot} />}
        </TouchableOpacity>

        {CATEGORIES.map((cat, index) => (
          <TouchableOpacity
            key={cat.name}
            onPress={() => setCategory(cat.name)}
            style={[
              styles.categoryBubble,
              { backgroundColor: cat.color },
              category === cat.name && styles.categorySelected,
            ]}
          >
            <Text style={styles.categoryNumber}>0{index + 1}</Text>
            <Ionicons name={cat.icon} size={25} color="#FFFFFF" />
            <Text style={styles.categoryLabel}>{cat.name}</Text>
            {category === cat.name && <View style={styles.bubbleDot} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.clothingGrid}>
        {filteredItems.map(item => {
          const selected = outfit.some(piece => piece.id === item.id);
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.clothingCard, selected && styles.cardSelected]}
              onPress={() => addToLook(item)}
            >
              <View style={styles.cardImageWrap}>
                <ClothingImage item={item} size={140} />
                <TouchableOpacity
  onPress={() => deleteItem(item.id)}
  style={{
    position: 'absolute',
    top: 7,
    right: 7,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  }}
>
  <Ionicons name="trash-outline" size={17} color={BERRY} />
</TouchableOpacity>
                {selected && (
                  <View style={styles.checkCircle}>
                    <Ionicons name="checkmark" size={17} color="#FFFFFF" />
                  </View>
                )}
              </View>
              <Text style={styles.clothingName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.clothingCategory}>{item.category}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.mainButton} onPress={saveLook}>
        <Text style={styles.mainButtonText}>SAUVEGARDER MON LOOK</Text>
        <Ionicons name="heart" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </>
  );

  const renderDressing = () => (
    <>
      <View style={[styles.hero, { backgroundColor: YELLOW }]}>
        <Text style={styles.heroKicker}>HELLO, FASHION LOVER</Text>
        <Text style={styles.heroSerif}>My little</Text>
        <Text style={styles.heroBig}>DRESSING.</Text>
        <Text style={styles.heroNote}>EVERY PIECE HAS A STORY.</Text>
        <View style={styles.heroDecoration}>
          <Ionicons name="sparkles" size={34} color="#FFFFFF" />
        </View>
      </View>

      <SectionTitle small="01 / NOUVELLE PIÈCE" title="J'ajoute !" />

      <View style={styles.formCard}>
        <TouchableOpacity style={styles.photoPicker} onPress={choosePhoto}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.previewImage} />
          ) : (
            <>
              <View style={styles.photoIcon}>
                <Ionicons name="camera" size={32} color={INK} />
              </View>
              <Text style={styles.photoTitle}>TA PHOTO ICI</Text>
              <Text style={styles.photoSubtitle}>OUVRIR MA GALERIE +</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.inputLabel}>SON PETIT NOM</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Mon blazer préféré..."
          placeholderTextColor="#AA9B91"
          value={newName}
          onChangeText={setNewName}
        />

        <Text style={styles.inputLabel}>SA CATÉGORIE</Text>
        <View style={styles.formCategories}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.name}
              onPress={() => setNewCategory(cat.name)}
              style={[
                styles.formCategory,
                { backgroundColor: newCategory === cat.name ? cat.color : '#FFF4EC' },
              ]}
            >
              <Text style={[
                styles.formCategoryText,
                newCategory === cat.name && styles.formCategoryTextActive
              ]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.mainButton} onPress={addClothing}>
          <Text style={styles.mainButtonText}>AJOUTER À MON DRESSING</Text>
          <Ionicons name="add-circle" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <SectionTitle small="02 / MA COLLECTION" title="Tout mon dressing" right={`${items.length} PIÈCES`} />

      {CATEGORIES.map(cat => {
        const group = items.filter(item => item.category === cat.name);
        if (!group.length) return null;

        return (
          <View key={cat.name} style={styles.inventoryGroup}>
            <View style={styles.inventoryHeading}>
              <View style={[styles.inventoryDot, { backgroundColor: cat.color }]} />
              <Text style={styles.inventoryTitle}>{cat.name}</Text>
              <Text style={styles.counter}>{group.length}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {group.map(item => (
                <View key={item.id} style={styles.inventoryItem}>
                  <ClothingImage item={item} size={105} />
                  <Text style={styles.pieceName} numberOfLines={1}>{item.name}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        );
      })}
    </>
  );

  const renderFavorites = () => (
    <>
      <View style={[styles.hero, { backgroundColor: BABY }]}>
        <Text style={styles.heroKicker}>LES LOOKS QU'ON AIME</Text>
        <Text style={styles.heroSerif}>Oh my</Text>
        <Text style={styles.heroBig}>FAVORITES!</Text>
        <Text style={styles.heroNote}>A LITTLE BIT OF MAGIC.</Text>
        <View style={styles.heroDecoration}>
          <Ionicons name="heart" size={36} color="#FFFFFF" />
        </View>
      </View>

      <SectionTitle small="TES CRÉATIONS" title="Mes coups de cœur" right={`${favorites.length} LOOKS`} />

      {favorites.length === 0 ? (
        <View style={styles.emptyFavorites}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart" size={30} color={PINK} />
          </View>
          <Text style={styles.emptyTitle}>Bientôt ici !</Text>
          <Text style={styles.emptyText}>Tes looks préférés t'attendent.</Text>
          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => setTab('Composer')}
          >
            <Text style={styles.outlineButtonText}>CRÉER UN LOOK</Text>
          </TouchableOpacity>
        </View>
      ) : (
        favorites.map((look, index) => (
          <View key={look.id} style={styles.favoriteCard}>
            <View style={styles.favoriteTop}>
              <View>
                <Text style={styles.eyebrow}>LOOK N°{favorites.length - index}</Text>
                <Text style={styles.favoriteTitle}>{look.name}</Text>
              </View>
              <Ionicons name="heart" size={25} color={PINK} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {look.items.map(item => (
                <View key={item.id} style={styles.favoritePiece}>
                  <ClothingImage item={item} size={90} />
                  <Text style={styles.pieceName} numberOfLines={1}>{item.name}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.editLookButton} onPress={() => editLook(look)}>
              <Text style={styles.editLookText}>RECRÉER CE LOOK</Text>
              <Ionicons name="arrow-forward" size={17} color={INK} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={CREAM} />

      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>MY DRESSING<Text style={{ color: PINK }}>🍒</Text></Text>
          <Text style={styles.brandSubtitle}>by MG</Text>
        </View>
        <View style={styles.headerBadge}>
          <Ionicons name="sparkles" size={22} color={INK} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'Composer' && renderComposer()}
        {tab === 'Dressing' && renderDressing()}
        {tab === 'Favoris' && renderFavorites()}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Fashion is fun.</Text>
          <Text style={styles.footerSmall}>MY DRESSING 🍒</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        {[
          { name: 'Composer', icon: 'color-wand-outline', color: PINK },
          { name: 'Dressing', icon: 'shirt-outline', color: YELLOW },
          { name: 'Favoris', icon: 'heart-outline', color: BABY },
        ].map(item => {
          const active = tab === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              style={styles.navItem}
              onPress={() => setTab(item.name)}
            >
              <View style={[
                styles.navIcon,
                active && { backgroundColor: item.color },
              ]}>
                <Ionicons name={item.icon} size={22} color={active ? '#FFFFFF' : '#9B8E86'} />
              </View>
              <Text style={[styles.navText, active && styles.navTextActive]}>
                {item.name.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: CREAM },
  header: {
    paddingHorizontal: 21, paddingVertical: 13,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F0E3D8',
  },
  brand: { fontSize: 21, fontWeight: '900', letterSpacing: 0.5, color: INK },
  brandSubtitle: { fontSize: 8, letterSpacing: 2.5, color: PINK, marginTop: 3, fontWeight: '800' },
  headerBadge: {
    width: 43, height: 43, borderRadius: 22,
    backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center',
  },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 19, paddingBottom: 25 },
  hero: {
    backgroundColor: PINK, borderRadius: 27, padding: 22,
    marginTop: 19, marginBottom: 27, minHeight: 205,
    overflow: 'hidden', justifyContent: 'center',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroKicker: { fontSize: 9, letterSpacing: 1.8, fontWeight: '900', color: '#FFFFFF', marginBottom: 10 },
  heroSerif: { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 34, color: '#FFFFFF' },
  heroBig: { fontSize: 43, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1.5 },
  heroNote: { fontSize: 9, letterSpacing: 2, color: '#FFFFFF', fontWeight: '900', marginTop: 10 },
  heroCherry: {
    width: 78, height: 78, borderRadius: 40,
    backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center',
    transform: [{ rotate: '10deg' }],
  },
  cherryText: { fontSize: 38 },
  heroDecoration: {
    position: 'absolute', right: 23, bottom: 20,
    width: 64, height: 64, borderRadius: 35,
    backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center',
  },
  sectionHeading: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-end', marginBottom: 14, marginTop: 8,
  },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.7, color: PINK, marginBottom: 5 },
  sectionTitle: { fontFamily: 'Georgia', fontSize: 25, color: INK },
  counter: { fontSize: 9, fontWeight: '900', color: '#9B8E86', letterSpacing: 1 },
  lookBoard: {
    backgroundColor: '#FFFFFF', borderRadius: 22, padding: 15,
    minHeight: 170, marginBottom: 25, borderWidth: 1, borderColor: '#F0E5DC',
  },
  emptyLook: { alignItems: 'center', justifyContent: 'center', paddingVertical: 13 },
  emptyIcon: {
    width: 57, height: 57, borderRadius: 30, backgroundColor: '#FFE1E7',
    alignItems: 'center', justifyContent: 'center', marginBottom: 9,
  },
  emptyTitle: { fontFamily: 'Georgia', fontSize: 21, color: INK, marginBottom: 5 },
  emptyText: { fontSize: 12, color: '#9B8E86', textAlign: 'center', lineHeight: 18 },
  lookGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  lookPiece: { width: 105, alignItems: 'center', position: 'relative' },
  removeCircle: {
    position: 'absolute', right: -2, top: -4, width: 23, height: 23,
    borderRadius: 12, backgroundColor: BERRY, alignItems: 'center', justifyContent: 'center',
  },
  clearButton: { alignSelf: 'center', marginTop: 14 },
  clearText: { color: PINK, fontSize: 9, fontWeight: '900', letterSpacing: 1.3 },
  categoryScroll: { gap: 12, paddingVertical: 8, paddingBottom: 20 },
  categoryBubble: {
    width: 96, height: 96, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  categorySelected: { borderWidth: 3, borderColor: INK },
  categoryNumber: { fontSize: 8, fontWeight: '900', color: '#FFFFFF', letterSpacing: 1 },
  categoryAll: { fontSize: 17, fontWeight: '900', color: '#FFFFFF' },
  categoryWhite: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  categoryLabel: { fontSize: 9, fontWeight: '900', color: '#FFFFFF' },
  bubbleDot: { position: 'absolute', bottom: 7, width: 5, height: 5, borderRadius: 3, backgroundColor: INK },
  clothingGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 22 },
  clothingCard: {
    width: '48%', backgroundColor: '#FFFFFF', padding: 9,
    borderRadius: 19, marginBottom: 13, borderWidth: 1, borderColor: '#F0E5DC',
  },
  cardSelected: { borderColor: PINK, borderWidth: 2 },
  cardImageWrap: {
    backgroundColor: '#FFF3EC', borderRadius: 13, alignItems: 'center',
    justifyContent: 'center', paddingVertical: 6, position: 'relative',
  },
  clothingImage: {
    backgroundColor: '#F8F1EA', borderRadius: 12,
    overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
  },
  photo: { width: '100%', height: '100%' },
  clothingName: { color: INK, fontWeight: '800', fontSize: 12, marginTop: 9 },
  clothingCategory: { color: PINK, fontSize: 10, marginTop: 3, fontWeight: '700' },
  checkCircle: {
    position: 'absolute', right: 7, top: 7, backgroundColor: PINK,
    width: 25, height: 25, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
  },
  pieceName: { color: INK, fontSize: 10, fontWeight: '700', marginTop: 7, textAlign: 'center' },
  mainButton: {
    backgroundColor: PINK, borderRadius: 30, minHeight: 56,
    paddingHorizontal: 20, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', marginTop: 5,
  },
  mainButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 1.1 },
  formCard: {
    backgroundColor: '#FFFFFF', borderRadius: 22, padding: 15,
    marginBottom: 27, borderWidth: 1, borderColor: '#F0E5DC',
  },
  photoPicker: {
    height: 190, backgroundColor: '#FFE5E8', borderRadius: 17,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: 20,
  },
  photoIcon: {
    width: 58, height: 58, borderRadius: 30, backgroundColor: YELLOW,
    alignItems: 'center', justifyContent: 'center', marginBottom: 9,
  },
  photoTitle: { fontSize: 15, fontWeight: '900', color: INK, letterSpacing: 1 },
  photoSubtitle: { fontSize: 9, color: PINK, fontWeight: '900', letterSpacing: 1.3, marginTop: 6 },
  previewImage: { width: '100%', height: '100%' },
  inputLabel: { fontSize: 9, fontWeight: '900', color: INK, letterSpacing: 1.3, marginBottom: 8 },
  textInput: {
    height: 48, borderWidth: 1, borderColor: '#EDE2D8',
    borderRadius: 11, paddingHorizontal: 13, fontSize: 13,
    color: INK, marginBottom: 19,
  },
  formCategories: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 20 },
  formCategory: { borderRadius: 20, paddingVertical: 9, paddingHorizontal: 12 },
  formCategoryText: { fontSize: 10, color: INK, fontWeight: '800' },
  formCategoryTextActive: { color: '#FFFFFF' },
  inventoryGroup: { marginBottom: 24 },
  inventoryHeading: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 13 },
  inventoryDot: { width: 11, height: 11, borderRadius: 6 },
  inventoryTitle: { fontFamily: 'Georgia', fontSize: 21, color: INK, flex: 1 },
  inventoryItem: { width: 110, marginRight: 13 },
  emptyFavorites: {
    backgroundColor: '#FFFFFF', borderRadius: 22,
    alignItems: 'center', padding: 27, marginTop: 5,
  },
  outlineButton: {
    borderWidth: 2, borderColor: PINK, borderRadius: 25,
    paddingVertical: 13, paddingHorizontal: 18, marginTop: 19,
  },
  outlineButtonText: { color: PINK, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  favoriteCard: {
    backgroundColor: '#FFFFFF', padding: 16, borderRadius: 21,
    marginBottom: 16, borderWidth: 1, borderColor: '#F0E5DC',
  },
  favoriteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  favoriteTitle: { fontFamily: 'Georgia', fontSize: 23, color: INK },
  favoritePiece: { width: 92, marginRight: 11 },
  editLookButton: {
    borderTopWidth: 1, borderTopColor: '#F0E5DC', marginTop: 15,
    paddingTop: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  editLookText: { fontSize: 9, fontWeight: '900', letterSpacing: 1, color: INK },
  footer: { alignItems: 'center', paddingVertical: 33 },
  footerText: { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 21, color: INK },
  footerSmall: { fontSize: 8, letterSpacing: 2, color: PINK, marginTop: 8, fontWeight: '800' },
  bottomNav: {
    height: 73, backgroundColor: '#FFFFFF', borderTopWidth: 1,
    borderTopColor: '#F0E5DC', flexDirection: 'row',
    justifyContent: 'space-around', alignItems: 'center', paddingBottom: 4,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navIcon: {
    width: 37, height: 37, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  navText: { fontSize: 8, fontWeight: '800', color: '#9B8E86', letterSpacing: 0.8 },
  navTextActive: { color: INK },
});