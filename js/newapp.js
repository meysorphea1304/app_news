let searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];
let savedArticles = JSON.parse(localStorage.getItem('savedArticles')) || [];

$(document).ready(function () {
  renderHistory();
  renderSaved();

  // Input Validation & Click Event
  $('#searchBtn').on('click', async function () {
    const query = $('#searchInput').val().trim();
    const $input = $('#searchInput');
    const $errorMsg = $('#errorMsg');

    // Validation: Empty check & minLength(3)
    if (query === '') {
      $input.addClass('error');
      $errorMsg.text('សូមបញ្ចូលពាក្យគន្លឹះដើម្បីស្វែងរក!').show();
      return;
    } else if (query.length < 3) {
      $input.addClass('error');
      $errorMsg.text('ពាក្យគន្លឹះត្រូវមានយ៉ាងតិច ៣ តួអក្សរ!').show();
      return;
    } else {
      $input.removeClass('error');
      $errorMsg.hide();
    }

    //  Save Search History to localStorage
    if (!searchHistory.includes(query)) {
      searchHistory.push(query);
      localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
      renderHistory();
    }

    await fetchNews(query);
  });
});

//  Fetch API + async/await + try/catch + response.ok
async function fetchNews(query) {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts');
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
    const data = await response.json();
    
    // Filter data matching search keyword
    const filteredData = data.filter(item => 
      item.title.toLowerCase().includes(query.toLowerCase()) || 
      item.body.toLowerCase().includes(query.toLowerCase())
    );

    renderResults(filteredData);
  } catch (error) {
    console.error('Error fetching news:', error);
    $('#results').html('<p style="color: red;">មានបញ្ហាក្នុងការទាញយកទិន្នន័យ!</p>');
  }
}

//  renderResults(data) using forEach, Template Literal & jQuery .fadeIn()
function renderResults(data) {
  const $results = $('#results');
  $results.empty();

  if (data.length === 0) {
    $results.html('<p>រកមិនឃើញព័ត៌មានដែលស្វែងរកឡើយ!</p>');
    return;
  }

  data.forEach(item => {
    const cleanTitle = item.title.replace(/'/g, "&apos;");
    const cleanBody = item.body.replace(/'/g, "&apos;");

    const cardHtml = `
      <div class="card">
        <h4>${item.title}</h4>
        <p>${item.body}</p>
        <button onclick="saveArticle(${item.id}, '${cleanTitle}', '${cleanBody}')">រក្សាទុក (Save)</button>
      </div>
    `;
    
    const $card = $(cardHtml);
    $results.append($card);
    $card.fadeIn(400);
  });
}

//  Save Article to localStorage + Render Saved List + Remove Item
function saveArticle(id, title, body) {
  const exists = savedArticles.some(article => article.id === id);
  if (!exists) {
    savedArticles.push({ id, title, body });
    localStorage.setItem('savedArticles', JSON.stringify(savedArticles));
    renderSaved();
  }
}

function removeSavedArticle(id) {
  savedArticles = savedArticles.filter(article => article.id !== id);
  localStorage.setItem('savedArticles', JSON.stringify(savedArticles));
  renderSaved();
}

function renderSaved() {
  const $saved = $('#saved');
  $saved.empty();

  if (savedArticles.length === 0) {
    $saved.html('<p>គ្មានអត្ថបទដែលបានរក្សាទុកឡើយ។</p>');
    return;
  }

  savedArticles.forEach(item => {
    const savedCardHtml = `
      <div class="card" style="display: block;">
        <h4>${item.title}</h4>
        <p>${item.body}</p>
        <button class="btn-danger" onclick="removeSavedArticle(${item.id})">លុប (Remove)</button>
      </div>
    `;
    $saved.append(savedCardHtml);
  });
}

//  Render Search History List
function renderHistory() {
  const $historyList = $('#historyList');
  $historyList.empty();

  if (searchHistory.length === 0) {
    $historyList.html('<li>គ្មានប្រវត្តិស្វែងរក</li>');
    return;
  }

  searchHistory.forEach(term => {
    $historyList.append(`<li>${term}</li>`);
  });
}