// index.js

const recipeSelect = document.getElementById("recipeSelect")
const recipesDiv = document.getElementById("recipesDiv")
const searchInput = document.getElementById("searchInput")
const categoryCounter = document.getElementById("categoryCounter")
// console.log(recipeSelect);

let Grecipes = []
let GcurrentRecipe



// מקשיב לבחירת המתקונים 
recipeSelect.addEventListener("change", () => {
    getRecipeFromAPI(recipeSelect.value) // פונקציה שמושכת את המידע שנבחר מה שרת

})

// getRecipeFromAPI(recipeSelect.value)

loadFromStorage()
// ==========================
//  משיכת מידע מהשרת
// ==========================

async function getRecipeFromAPI(categoryOfrecipe) {
    lodingBar() // פונקציה שפועלת בזמן טעינת המידע מהשרת

    let res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${categoryOfrecipe}`
    )
    const data = await res.json()
    Grecipes = data.meals || []
    GcurrentRecipe = Grecipes

    saveToStorage() // שומר את המידע בלוקאל סטורג
    renderToRecipeCard(GcurrentRecipe)
     countByCategory()

}

function lodingBar() {   // פונקציה שפועלת בזמן טעינת המידע מהשרת
    recipesDiv.innerHTML = `
        <div class="loading">
        <div class="loader"></div>
        Loding...
    </div>
    `
}
// ==========================
//  רינדור הכרטיסים לדום
// ==========================

function renderToRecipeCard(currentRecipeData) { // מייצרת כרטיס אוכל ומציגה אותו בדום
    if (!currentRecipeData.length) { // בדיקה האם התקבל מידע והצגת הודעה בהתאם
        recipesDiv.innerHTML = `
        <div class="message">
        <p>No result found</p>

    </div>
    `
        return
    }

    recipesDiv.innerHTML = currentRecipeData
        .map(
            (recipe) => `

        <div class="recipe-card">
        <img src="${recipe.strMealThumb}" alt="meal-pic" />
        <h3>${recipe.strMeal}</h3>
        <button onclick="showFullRecipe('${recipe.idMeal}')">Details</button>
        <button onclick="deletRecipe('${recipe.idMeal}')">Del</button>

</div>
`
        )
        .join("")
}

// ==========================
// הצגת תפריט שלם בחלון חדש 
// ==========================

function showFullRecipe(idMeal) {
    const fullRecipe = Grecipes.find((meal) => meal.idMeal === idMeal)

    if (!fullRecipe) {
        recipesDiv.innerHTML = `
        <div class="message">
            <p>Recipe not found</p>
            <button onclick="renderToRecipeCard(GcurrentRecipe)">Back</button>
        </div>
        `
        return
    }

    recipesDiv.innerHTML = `
        <div class="meal-details">
            <button onclick="renderToRecipeCard(GcurrentRecipe)">Back</button>

            <h2>${fullRecipe.strMeal}</h2>
            <img src="${fullRecipe.strMealThumb}" alt="meal-pic" />

            <p><strong>Category:</strong> ${fullRecipe.strCategory}</p>
            <p><strong>Area:</strong> ${fullRecipe.strArea}</p>

            <h3>Instructions</h3>
            <p>${fullRecipe.strInstructions}</p>
        </div>
    `
}


// ====================================
// טעינה מיגע ראשונית מה localStorage
// ====================================
function loadFromStorage() {
    const storageData = localStorage.getItem("Grecipes")

    if (storageData) {
        const parsedData = JSON.parse(storageData)

        Grecipes = parsedData
        GcurrentRecipe = parsedData
        renderToRecipeCard(GcurrentRecipe)
        countByCategory()
    } else {
        lodingBar()
        // getRecipeFromAPI("chicken")
        getRecipeFromAPI(recipeSelect.value)
    }
}




// ===========================
// שמירת מידע ב localStorage
// ===========================
function saveToStorage() {
    localStorage.setItem("Grecipes", JSON.stringify(Grecipes));
}

// ==========================
// מחיקת כרטיסיה
// ==========================
function deletRecipe(id) {
    Grecipes = Grecipes.filter((meal) => meal.idMeal !== id)
    GcurrentRecipe = GcurrentRecipe.filter((meal) => meal.idMeal !== id)

    saveToStorage();
    renderToRecipeCard(GcurrentRecipe);
    countByCategory()
}

// ==========================
//  חיפוש 
// ==========================
searchInput.addEventListener("input", () => {
    const value = searchInput.value.toLowerCase().trim() // קולט את הכתב בחיפוש וממיר לאותיות קטנות
    const filtered = Grecipes.filter((meal) =>
        meal.strMeal.toLowerCase().includes(value)
    )
    // console.log(value);
    // console.log(filtered);
    GcurrentRecipe = filtered
    renderToRecipeCard(filtered)
})

// ================================================
//  ספירה והצגת כמות כרטיסיות בכל קטגוריה נבחרת
// ================================================
// // countByCategory()
// function countByCategory() {
//   const countRes = Grecipes.reduce((countData, meal) => {
//     if (!countData[meal.strCategory]) {
//       countData[meal.strCategory] = 1
//     } else {
//       countData[meal.strCategory]++
//     }
//     return countData
//   }, {})

//   console.log(countRes)
// //   alert(JSON.stringify(countRes, null, 2))

// }

function countByCategory() {
    const countRes = Grecipes.reduce((countData, meal) => {
        if (!countData[meal.strCategory]) {
            countData[meal.strCategory] = 1
        } else {
            countData[meal.strCategory]++
        }
        return countData
    }, {})

    const categoryKeys = Object.keys(countRes)

    if (!categoryKeys.length) {
        categoryCounter.innerHTML = `
            <div class="category-box">
                <h3>Category Count</h3>
                <p>No category data found</p>
            </div>
        `
        return
    }

    categoryCounter.innerHTML = `
        <div class="category-box">
            <h3>Category Count</h3>
            ${categoryKeys
                .map((categoryName) => `
                    <div class="category-row">
                        <span>${categoryName}</span>
                        <span>${countRes[categoryName]}</span>
                    </div>
                `)
                .join("")}
        </div>
    `
}