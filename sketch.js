let myMap;
let canvas;
const mappa = new Mappa('Leaflet');

// 模擬測站數據
let stations = [
  { name: "台北站", lat: 25.0374, lng: 121.5648, rainfall: 15.5 },
  { name: "台中站", lat: 24.1477, lng: 120.6736, rainfall: 5.2 },
  { name: "高雄站", lat: 22.6273, lng: 120.3014, rainfall: 12.0 },
  { name: "花蓮站", lat: 23.9772, lng: 121.6044, rainfall: 2.1 },
  { name: "台南站", lat: 22.9997, lng: 120.2270, rainfall: 8.4 }
];

let dataTime = "2024-05-26 14:00"; // 模擬 OpenData 產生時間

let hoveredStation = -1;

const options = {
  lat: 23.5,
  lng: 121,
  zoom: 7,
  style: "http://{s}.tile.osm.org/{z}/{x}/{y}.png"
};

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  myMap = mappa.tileMap(options);
  myMap.overlay(canvas);
}

// 取得雨量對應顏色的函式 (分六級)
function getRainColor(r) {
  if (r <= 0) return color(200, 200, 200, 200);      // 無雨 (灰色)
  if (r <= 2) return color(174, 235, 253, 200);     // 微量 (淺藍)
  if (r <= 10) return color(0, 255, 0, 200);        // 小雨 (綠色)
  if (r <= 20) return color(255, 255, 0, 200);      // 中雨 (黃色)
  if (r <= 40) return color(255, 165, 0, 200);      // 大雨 (橘色)
  return color(255, 0, 0, 200);                     // 豪雨 (紅色)
}

const rainLevels = [
  { label: "無雨 (0)", color: [200, 200, 200] },
  { label: "微量 (0-2)", color: [174, 235, 253] },
  { label: "小雨 (2-10)", color: [0, 255, 0] },
  { label: "中雨 (10-20)", color: [255, 255, 0] },
  { label: "大雨 (20-40)", color: [255, 165, 0] },
  { label: "豪雨 (>40)", color: [255, 0, 0] }
];

function draw() {
  clear();
  
  let anyRain = false;
  hoveredStation = -1; // 重設滑鼠懸停狀態

  // 1. 處理左側面板與懸停偵測
  drawSidebar();

  // 2. 繪製地圖上的測站
  for (let i = 0; i < stations.length; i++) {
    let s = stations[i];
    const pos = myMap.latLngToPixel(s.lat, s.lng);
    
    if (s.rainfall > 0) anyRain = true;

    // 使用新的分級顏色
    fill(getRainColor(s.rainfall));
    stroke(0);
    
    // 判斷直徑：如果滑鼠移到面板上的該站名，直徑加大
    let diameter = map(s.rainfall, 0, 20, 10, 30);
    if (isMouseOverStationInSidebar(i)) {
      diameter *= 2; 
      hoveredStation = i;
      fill(255, 255, 0); // 懸停時變黃色強調
    }
    
    ellipse(pos.x, pos.y, diameter, diameter);
  }

  // 3. 右上角天氣效果
  drawWeatherIcon(anyRain);

  // 4. 繪製顏色圖例
  drawLegend();
}

function drawSidebar() {
  // 面板背景
  fill(0, 0, 0, 150);
  noStroke();
  rect(0, 0, 200, height);
  
  fill(255);
  textSize(16);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  text("測站雨量列表", 20, 20);
  textSize(12);
  textStyle(NORMAL);
  text(`更新時間: ${dataTime}`, 20, 45);
  
  for (let i = 0; i < stations.length; i++) {
    let yPos = 80 + i * 30;
    
    // 偵測滑鼠是否在該文字區域
    if (mouseX > 0 && mouseX < 200 && mouseY > yPos && mouseY < yPos + 25) {
      fill(255, 255, 0);
    } else {
      fill(255);
    }
    
    text(`${stations[i].name}: ${stations[i].rainfall} mm`, 20, yPos);
  }
}

function isMouseOverStationInSidebar(index) {
  let yPos = 80 + index * 30;
  return (mouseX > 0 && mouseX < 200 && mouseY > yPos && mouseY < yPos + 25);
}

function drawWeatherIcon(isRaining) {
  push();
  translate(width - 80, 60);
  if (!isRaining) {
    // 太陽
    fill(255, 204, 0);
    noStroke();
    ellipse(0, 0, 50, 50);
    for (let a = 0; a < 360; a += 45) {
      stroke(255, 204, 0);
      strokeWeight(4);
      line(0, 0, cos(radians(a)) * 40, sin(radians(a)) * 40);
    }
  } else {
    // 下雨 (雲朵)
    fill(150);
    noStroke();
    ellipse(-15, 0, 40, 40);
    ellipse(15, 0, 40, 40);
    ellipse(0, -10, 40, 40);
    stroke(0, 100, 255);
    strokeWeight(2);
    line(-10, 20, -15, 35);
    line(5, 20, 0, 35);
    line(20, 20, 15, 35);
  }
  pop();
}

function drawLegend() {
  // 繪製圖例面板
  fill(255, 255, 255, 150);
  rect(width - 160, height - 210, 140, 190);
  
  textSize(12);
  textAlign(LEFT, CENTER);
  for(let i=0; i < rainLevels.length; i++) {
    fill(rainLevels[i].color);
    stroke(0);
    rect(width - 150, height - 200 + i * 30, 20, 20);
    fill(0);
    noStroke();
    text(rainLevels[i].label, width - 120, height - 190 + i * 30);
  }
}