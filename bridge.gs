/**
 * Google Apps Script Bridge for GitHub Database (Signup/Login Version)
 * 
 * Instructions:
 * 1. Set Project Settings -> Script Properties:
 *    - GITHUB_TOKEN: Your GitHub Personal Access Token
 *    - REPO_OWNER: Your GitHub Username
 *    - REPO_NAME: Your Repository Name
 *    - ADMIN_PASSWORD: "4114"
 *    - USER_DB: "{}" (Empty JSON string to start)
 */

const PROPERTIES = PropertiesService.getScriptProperties();

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const { action, email, password, role } = payload;
    
    // 1. Sign Up Handler
    if (action === 'signup') {
      let users = JSON.parse(PROPERTIES.getProperty('USER_DB') || '{}');
      if (users[email]) {
        return createResponse({ success: false, message: 'User already exists' });
      }
      users[email] = password;
      PROPERTIES.setProperty('USER_DB', JSON.stringify(users));
      return createResponse({ success: true });
    }
    
    // 2. Login Handler
    if (action === 'login') {
      if (role === 'admin') {
        const storedAdminPass = PROPERTIES.getProperty('ADMIN_PASSWORD');
        const isAdmin = (email === 'vinjamurihemavignesh@gmail.com' && password === storedAdminPass);
        return createResponse({ success: isAdmin });
      } else {
        let users = JSON.parse(PROPERTIES.getProperty('USER_DB') || '{}');
        const isValid = (users[email] && users[email] === password);
        return createResponse({ success: isValid });
      }
    }
    
    // 3. Reset Request
    if (action === 'resetRequest') {
      MailApp.sendEmail(email, "Lore Map - Reset", "A password reset has been requested for your account.");
      return createResponse({ success: true });
    }

    // 4. Story Submission
    if (action === 'submitStory') {
      return handleStoryCommit(payload);
    }
    
    return createResponse({ success: false, message: 'Unknown action' });
      
  } catch (err) {
    return createResponse({ success: false, message: err.toString() });
  }
}

function handleStoryCommit(data) {
  const { blockId, roomName, author, content, realIdentity } = data;
  const url = `https://api.github.com/repos/${PROPERTIES.getProperty('REPO_OWNER')}/${PROPERTIES.getProperty('REPO_NAME')}/contents/lore_map.json`;
  const options = {
    headers: {
      'Authorization': `token ${PROPERTIES.getProperty('GITHUB_TOKEN')}`,
      'Accept': 'application/vnd.github.v3+json'
    }
  };
  
  const response = UrlFetchApp.fetch(url, options);
  const fileData = JSON.parse(response.getContentText());
  const decodedJson = JSON.parse(Utilities.newBlob(Utilities.base64Decode(fileData.content.replace(/\s/g, ''))).getDataAsString());
  
  let block = decodedJson.blocks.find(b => b.id === blockId);
  if (!block) throw new Error("Block not found");
  
  let room = block.rooms.find(r => r.name.toLowerCase() === roomName.toLowerCase());
  if (!room) {
    room = { id: roomName.toLowerCase().replace(/\s+/g, '-'), name: roomName, stories: [] };
    block.rooms.push(room);
  }
  
  room.stories.push({
    author: author || "Anonymous",
    content: content,
    timestamp: new Date().toISOString(),
    realIdentity: realIdentity
  });
  
  const updatePayload = {
    message: `Lore added by ${author}`,
    content: Utilities.base64Encode(JSON.stringify(decodedJson, null, 2)),
    sha: fileData.sha
  };
  
  UrlFetchApp.fetch(url, {
    method: 'put',
    headers: {
      'Authorization': `token ${PROPERTIES.getProperty('GITHUB_TOKEN')}`,
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(updatePayload)
  });
  
  return createResponse({ success: true });
}

function createResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doOptions(e) {
  return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT);
}
