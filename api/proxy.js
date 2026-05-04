export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { action, title, projectId, assigneeId, priority, dueDate, taskId, stageId } = req.body;

  const ODOO_URL = 'https://skyline-ziplines.odoo.com';
  const API_KEY = '1417900ccafad6db6691f333264ccea177526c6f';
  const DB = 'skyline-ziplines';

  try {
    let response;

    switch (action) {
      case 'create_task':
        response = await fetch(`${ODOO_URL}/api/v1/common/call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'call',
            params: {
              service: 'object',
              method: 'execute_kw',
              args: [DB, 1, API_KEY, 'project.task', 'create', [{
                name: title,
                project_id: projectId,
                user_ids: assigneeId ? [assigneeId] : [],
                priority: priority || '0',
                date_deadline: dueDate || null
              }]]
            }
          })
        });
        break;

      case 'update_task':
        response = await fetch(`${ODOO_URL}/api/v1/common/call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'call',
            params: {
              service: 'object',
              method: 'execute_kw',
              args: [DB, 1, API_KEY, 'project.task', 'write', [taskId, {
                user_ids: assigneeId ? [assigneeId] : [],
                stage_id: stageId || null
              }]]
            }
          })
        });
        break;

      case 'get_team':
        response = await fetch(`${ODOO_URL}/api/v1/common/call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'call',
            params: {
              service: 'object',
              method: 'execute_kw',
              args: [DB, 1, API_KEY, 'res.users', 'search_read', [[['active', '=', true]], ['id', 'name', 'email']]]
            }
          })
        });
        break;

      case 'get_tasks':
        response = await fetch(`${ODOO_URL}/api/v1/common/call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'call',
            params: {
              service: 'object',
              method: 'execute_kw',
              args: [DB, 1, API_KEY, 'project.task', 'search_read', [[['project_id', '=', projectId]], ['id', 'name', 'user_ids', 'stage_id', 'priority', 'date_deadline']]]
            }
          })
        });
        break;

      default:
        return res.status(400).json({ error: 'Unknown action' });
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
}
