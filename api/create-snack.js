const { Snack } = require('snack-sdk');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { files, name, dependencies } = req.body;
    console.log('📱 Creating Snack...');

    const appCode = files['App.tsx'] || files['App.js'] || Object.values(files)[0];

    if (!appCode) {
      return res.status(400).json({ error: 'No App code found' });
    }

    // Use AI-provided dependencies, or empty object
    const snackDependencies = dependencies || {};
    console.log('📦 Using dependencies:', snackDependencies);

    const snack = new Snack({
      files: {
        'App.js': {
          type: 'CODE',
          contents: appCode,
        },
      },
      name: name || 'Mobile App',
      sdkVersion: '51.0.0',
      dependencies: snackDependencies, // ← Use AI-generated dependencies
    });

    snack.setOnline(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    const saveResult = await snack.saveAsync({ ignoreUser: true });
    const state = await snack.getStateAsync();
    const expUrl = await snack.getUrlAsync();

    snack.setOnline(false);

    const snackId = saveResult.id || state.id;
    const snackUrl = saveResult.url || state.url || `https://snack.expo.dev/@snack/${snackId}`;

    return res.status(200).json({
      success: true,
      snackId,
      snackUrl,
      embedUrl: `https://snack.expo.dev/embedded/${snackId}?preview=true&platform=ios&theme=dark&hideEditor=true`,
      qrUrl: snackUrl,
      expUrl,
    });

  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};