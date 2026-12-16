/**
 * Google Apps Script (GAS) 部署程式碼｜國一下「生物分類」16 關學習網
 *
 * 功能：
 * 1. 維持開放式提交設計（學校、班級、座號，無須額外班級代碼，不收集真實姓名）。
 * 2. 自動分頁記錄四種資料：
 *    - type = "score"    -> 「總評量成績」
 *    - type = "organism" -> 「生物歸位戰成績」（街機遊戲 A，支援 Top 10 排行榜）
 *    - type = "trait"    -> 「特徵神探成績」（街機遊戲 B，支援 Top 10 排行榜）
 *    - type = "ai"       -> 「AI挑戰紀錄」（記錄原始作答、AI 分數、AI 評語、並附「老師調整分數」欄供覆核）
 *
 * 部署步驟：
 * 1. 開啟 Google 試算表 -> 擴充功能 -> Apps Script -> 貼上本檔案全部程式碼並儲存。
 * 2. 右上角「部署」->「新增部署」-> 類型選「網頁應用程式」。
 * 3. 執行身分：「我」；誰可以存取：「所有人」。
 * 4. 複製部署網址，於 Vercel 環境變數設定 VITE_GAS_DEPLOY_URL。
 */

function ensureSubmissionIdHeader_(sheet, colIndex) {
  if (sheet.getMaxColumns() < colIndex) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), colIndex - sheet.getMaxColumns());
  }
  var headerCell = sheet.getRange(1, colIndex);
  var currentHeader = String(headerCell.getValue() || "").trim();
  if (!currentHeader) {
    headerCell.setValue("提交編號");
    headerCell.setFontWeight("bold");
  }
}

function hasSubmissionId_(sheet, colIndex, submissionId) {
  if (!submissionId) return false;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var values = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0] || "").trim() === submissionId) {
      return true;
    }
  }
  return false;
}

function doPost(e) {
  var header = ContentService.MimeType.JSON;
  var lock = LockService.getScriptLock();
  var hasLock = false;
  try {
    var jsonString = e && e.postData ? e.postData.contents : "";
    var data = JSON.parse(jsonString);

    try {
      lock.waitLock(15000);
      hasLock = true;
    } catch (lockError) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: "無法取得寫入鎖定：" + lockError.toString() })
      ).setMimeType(header);
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    var type = data.type || "score";
    var className = data.className || "";
    var seatNumber = data.seatNumber || "";
    var school = data.school || "";
    var score = data.score !== undefined ? data.score : 0;
    var submissionId = data.submissionId ? String(data.submissionId).trim() : "";

    if (type === "ai") {
      var aiSheetName = "AI挑戰紀錄";
      var aiSubmissionCol = 10;
      var aiSheet = ss.getSheetByName(aiSheetName);
      if (!aiSheet) {
        aiSheet = ss.insertSheet(aiSheetName);
        aiSheet.appendRow([
          "提交時間",
          "學校",
          "班級",
          "座號",
          "題組編號",
          "學生原始作答",
          "AI分數",
          "AI評語",
          "老師調整分數",
          "提交編號"
        ]);
        aiSheet.getRange(1, 1, 1, aiSubmissionCol).setFontWeight("bold");
      } else {
        ensureSubmissionIdHeader_(aiSheet, aiSubmissionCol);
      }

      if (hasSubmissionId_(aiSheet, aiSubmissionCol, submissionId)) {
        return ContentService.createTextOutput(
          JSON.stringify({ status: "success", duplicate: true })
        ).setMimeType(header);
      }

      aiSheet.appendRow([
        new Date(),
        school,
        className,
        seatNumber,
        data.caseId || "",
        data.answer || "",
        score,
        data.feedback || "",
        "", // 空白欄供老師覆核填寫
        submissionId
      ]);
      SpreadsheetApp.flush();

      return ContentService.createTextOutput(
        JSON.stringify({ status: "success", message: "AI 挑戰紀錄已寫入" })
      ).setMimeType(header);
    }

    var sheetName = "總評量成績";
    if (type === "organism") {
      sheetName = "生物歸位戰成績";
    } else if (type === "trait") {
      sheetName = "特徵神探成績";
    }

    var scoreSubmissionCol = 6;
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(["提交時間", "班級", "座號", "學校", "分數", "提交編號"]);
      sheet.getRange(1, 1, 1, scoreSubmissionCol).setFontWeight("bold");
    } else {
      ensureSubmissionIdHeader_(sheet, scoreSubmissionCol);
    }

    if (hasSubmissionId_(sheet, scoreSubmissionCol, submissionId)) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "success", duplicate: true })
      ).setMimeType(header);
    }

    sheet.appendRow([new Date(), className, seatNumber, school, score, submissionId]);
    SpreadsheetApp.flush();

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", message: "成績已成功寫入：" + sheetName })
    ).setMimeType(header);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: error.toString() })
    ).setMimeType(header);
  } finally {
    if (hasLock) {
      lock.releaseLock();
    }
  }
}

function doGet(e) {
  var header = ContentService.MimeType.JSON;
  try {
    var type = (e && e.parameter && e.parameter.type) || "organism";
    var sheetName = "生物歸位戰成績";
    if (type === "trait") {
      sheetName = "特徵神探成績";
    } else if (type === "score") {
      sheetName = "總評量成績";
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "success", data: [] })
      ).setMimeType(header);
    }

    var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues();
    var records = [];
    for (var i = 0; i < values.length; i++) {
      var row = values[i];
      var scoreVal = parseFloat(row[4]);
      if (!isNaN(scoreVal)) {
        records.push({
          time: row[0],
          className: row[1],
          seatNumber: row[2],
          school: row[3] || "未填學校",
          score: scoreVal
        });
      }
    }

    records.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(a.time) - new Date(b.time);
    });

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", data: records.slice(0, 10) })
    ).setMimeType(header);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: error.toString() })
    ).setMimeType(header);
  }
}
