const mealsDiv = document.getElementById("meals");
const searchInput = document.getElementById("searchInput");
const mealSelect = document.getElementById("mealSelect");
const apiSelect = document.getElementById("apiSelect");
// console.log(mealSelect);



// שלב 1 חיבור של המיידע מדף לקובץ js
// שלב 2 לאסוף את המיידע של הסלקט
// שלב 3 לשלוח את המיידע ל API ולקבל את התוצאות
// שלב 4 להציג את התוצאות על המסך
// שלב 5 לרנדר את המיידע באמצעות הסלקט

let meals = [];
let currentMeals = [];

function showLoading() {
  mealsDiv.innerHTML = `
    <div class="loading">
      <div class="loader"></div>
      טוען נתונים...
    </div>
  `;
}



// ==========================
// API לפי SELECT
// ==========================
mealSelect.addEventListener("change", () => {
    // console.log(mealSelect.value);

  getMealsBySearch(mealSelect.value);
});

// `https://jsonplaceholder.typicode.com/${query}`
// ==========================
// apiSelect.addEventListener("change", () => {
//     // console.log(apiSelect.value);

//   getMealsBySearch(apiSelect.value);
// });

async function getMealsBySearch(query) {
    showLoading();

  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`,
    // `https://jsonplaceholder.typicode.com/${query}`
  );
  const data = await res.json();
  //   console.log(data);

  meals = data.meals || [];
  currentMeals = meals;

  saveToStorage();
  renderMeals(currentMeals);
}

// ==========================
// טעינה ראשונית
// ==========================
function loadFromStorage() {
  const saved = localStorage.getItem("meals");

  if (saved) {
    meals = JSON.parse(saved);
    currentMeals = meals;
    renderMeals(currentMeals);
  } else {
    showLoading();
    getMealsBySearch("chicken");
  }
}

// ==========================
function saveToStorage() {
  localStorage.setItem("meals", JSON.stringify(meals));
}

// ==========================
// MAP
// ==========================
function renderMeals(list) {
  if (!list.length) {
    mealsDiv.innerHTML = "<p>לא נמצאו תוצאות</p>";
    return;
  }

  mealsDiv.innerHTML = list
    .map(
      (meal) => `
      <div class="meal-card">
        <img src="${meal.strMealThumb}" />
        <h3>${meal.strMeal}</h3>

        <button onclick="showMeal('${meal.idMeal}')">
          פרטים
        </button>

        <button onclick="deleteMeal('${meal.idMeal}')">
          מחק
        </button>
      </div>
    `,
    )
    .join("");
}

// ==========================
// FILTER (חיפוש פנימי)
// ==========================
searchInput.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase();

  const filtered = meals.filter((meal) =>
    meal.strMeal.toLowerCase().includes(value),
  );

  currentMeals = filtered;
  renderMeals(currentMeals);
});

// ==========================
// FIND + החלפת מסך
// ==========================
function showMeal(id) {
  const meal = meals.find((m) => m.idMeal === id);
  if (!meal) return;

  mealsDiv.innerHTML = `
    <div class="meal-details">
      <button onclick="renderMeals(currentMeals)">⬅ חזור</button>

      <h2>${meal.strMeal}</h2>

      <img src="${meal.strMealThumb}" />

      <p><strong>קטגוריה:</strong> ${meal.strCategory}</p>
      <p><strong>מדינה:</strong> ${meal.strArea}</p>

      <h3>הוראות:</h3>
      <p>${meal.strInstructions}</p>
    </div>
  `;
}

// ==========================
// DELETE
// ==========================
function deleteMeal(id) {
  meals = meals.filter((meal) => meal.idMeal !== id);
  currentMeals = currentMeals.filter((meal) => meal.idMeal !== id);

  saveToStorage();
  renderMeals(currentMeals);
}

// ==========================
// REDUCE - ספירה לפי קטגוריות
// ==========================
function countByCategory() {
  const result = meals.reduce((acc, meal) => {
    if (!acc[meal.strCategory]) {
      acc[meal.strCategory] = 1;
    } else {
      acc[meal.strCategory]++;
    }
    return acc;
  }, {});

  console.log(result);
  alert(JSON.stringify(result, null, 2));
}

// ==========================
// SOME
// ==========================
function hasDessert() {
  const result = meals.some((meal) => meal.strCategory === "Dessert");

  console.log("יש קינוחים?", result);
}

// ==========================
loadFromStorage();
