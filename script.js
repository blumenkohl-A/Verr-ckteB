// Game State
const stocks = [];
const portfolio = {};
let cash = 10000;

// Configuration
const UPDATE_INTERVAL = 3000; // 3 seconds
const FLUCTUATION_RANGE = 0.05; // 5% max change

// Stock Data (Initial)
const STOCK_DATA = [
    { name: "TechNova", symbol: "TNV", price: 150.00 },
    { name: "GreenEnergy", symbol: "GRN", price: 45.50 },
    { name: "SpaceXplore", symbol: "SPX", price: 320.10 },
    { name: "FoodChain", symbol: "FDC", price: 28.75 },
    { name: "QuantumSoft", symbol: "QTS", price: 88.90 },
    { name: "BioLife", symbol: "BLF", price: 210.40 },
    { name: "OceanBlues", symbol: "OCB", price: 12.30 },
    { name: "MegaCorp", symbol: "MCP", price: 540.00 }
];

class Stock {
    constructor(name, symbol, price) {
        this.name = name;
        this.symbol = symbol;
        this.price = price;
        this.history = [price];
        this.change = 0;
        this.changePercent = 0;
    }

    updatePrice() {
        const volatility = (Math.random() * FLUCTUATION_RANGE * 2) - FLUCTUATION_RANGE; // -5% to +5%
        const change = this.price * volatility;
        this.price += change;
        this.change = change;
        this.changePercent = volatility * 100;

        // Ensure price doesn't go below 0.01
        if (this.price < 0.01) this.price = 0.01;

        this.history.push(this.price);
        if (this.history.length > 20) this.history.shift();
    }
}

// Initialization
function init() {
    STOCK_DATA.forEach(data => {
        stocks.push(new Stock(data.name, data.symbol, data.price));
        portfolio[data.symbol] = 0;
    });

    renderMarket();
    renderPortfolio();
    updateBalanceDisplay();

    setInterval(gameLoop, UPDATE_INTERVAL);
}

// Game Loop
function gameLoop() {
    stocks.forEach(stock => stock.updatePrice());
    renderMarket();
    updateBalanceDisplay();
    // Portfolio value changes with stock prices, so re-render or update values
    renderPortfolio();
}

// Rendering
function renderMarket() {
    const marketList = document.getElementById('stock-list');

    // Check if we need to create elements or just update
    if (marketList.children.length === 0 || marketList.children.length !== stocks.length) {
        marketList.innerHTML = '';
        stocks.forEach(stock => {
            const item = document.createElement('div');
            item.className = 'stock-item';
            item.id = `stock-${stock.symbol}`;
            item.innerHTML = `
                <div class="stock-info">
                    <span class="stock-name">${stock.name}</span>
                    <span class="stock-symbol">${stock.symbol}</span>
                </div>
                <div class="stock-price-container">
                    <div class="stock-price" id="price-${stock.symbol}">$${stock.price.toFixed(2)}</div>
                    <div class="stock-change" id="change-${stock.symbol}">
                        <span class="trend-icon"></span> <span class="change-val"></span>
                    </div>
                    <div class="actions">
                        <button class="btn-buy" onclick="buyStock('${stock.symbol}')">Kaufen</button>
                        <button class="btn-sell" id="btn-sell-${stock.symbol}" onclick="sellStock('${stock.symbol}')" style="display:none;">Verkaufen</button>
                    </div>
                </div>
            `;
            marketList.appendChild(item);
        });
    }

    // Update values
    stocks.forEach(stock => {
        const priceEl = document.getElementById(`price-${stock.symbol}`);
        const changeEl = document.getElementById(`change-${stock.symbol}`);
        const sellBtn = document.getElementById(`btn-sell-${stock.symbol}`);

        // Update Price
        priceEl.textContent = `$${stock.price.toFixed(2)}`;

        // Update Change
        const isPositive = stock.change >= 0;
        const trendClass = isPositive ? 'positive' : 'negative';
        const trendIcon = isPositive ? '▲' : '▼';
        const trendSign = isPositive ? '+' : '';

        changeEl.className = `stock-change ${trendClass}`;
        changeEl.innerHTML = `${trendIcon} ${trendSign}${stock.change.toFixed(2)} (${trendSign}${stock.changePercent.toFixed(2)}%)`;

        // Update Sell Button Visibility
        if (portfolio[stock.symbol] > 0) {
            sellBtn.style.display = 'inline-block';
        } else {
            sellBtn.style.display = 'none';
        }
    });
}

function renderPortfolio() {
    const portfolioList = document.getElementById('portfolio-list');
    portfolioList.innerHTML = '';

    let hasStocks = false;

    stocks.forEach(stock => {
        const quantity = portfolio[stock.symbol];
        if (quantity > 0) {
            hasStocks = true;
            const item = document.createElement('div');
            item.className = 'stock-item';
            const value = quantity * stock.price;

            // Calculate gain/loss logic could be added here if we tracked buy price

            item.innerHTML = `
                <div class="stock-info">
                    <span class="stock-name">${stock.name} (${quantity})</span>
                    <span class="stock-symbol">Gesamtwert: $${value.toFixed(2)}</span>
                </div>
                <div class="actions">
                     <button class="btn-sell" onclick="sellStock('${stock.symbol}')">Verkaufen</button>
                </div>
            `;
            portfolioList.appendChild(item);
        }
    });

    if (!hasStocks) {
        portfolioList.innerHTML = '<div class="empty-msg" style="padding:1rem; color:#94a3b8;">Du besitzt noch keine Aktien.</div>';
    }
}

function updateBalanceDisplay() {
    document.getElementById('cash-balance').textContent = `$${cash.toFixed(2)}`;

    let stockValue = 0;
    stocks.forEach(stock => {
        stockValue += (portfolio[stock.symbol] || 0) * stock.price;
    });

    document.getElementById('stock-value').textContent = `$${stockValue.toFixed(2)}`;
    document.getElementById('total-balance').textContent = `$${(cash + stockValue).toFixed(2)}`;
}

// Actions
window.buyStock = function (symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;

    if (cash >= stock.price) {
        cash -= stock.price;
        portfolio[symbol] = (portfolio[symbol] || 0) + 1;
        updateBalanceDisplay();
        renderPortfolio();
        renderMarket(); // To update sell button visibility
    } else {
        alert("Nicht genug Bargeld!");
    }
};

window.sellStock = function (symbol) {
    const stock = stocks.find(s => s.symbol === symbol);
    if (!stock) return;

    if (portfolio[symbol] > 0) {
        cash += stock.price;
        portfolio[symbol]--;
        updateBalanceDisplay();
        renderPortfolio();
        renderMarket();
    }
};

// Start Game
document.addEventListener('DOMContentLoaded', init);
