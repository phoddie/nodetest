const fs = require('fs');
const http = require('http');
const path = require('path');

const server = http.createServer((req, res) => {
  	console.log(req.method, req.url);
	if (req.method === 'GET') {
		if (req.url === '/') {
			fs.readFile('index.html', (err, data) => {
				res.writeHead(200, { 'Content-Type': 'text/html' });
				res.end(data);
			});
		} 
		else {
			const name = path.basename(req.url);
			if (fs.existsSync(name)) {
				const data = fs.readFileSync(name);
				res.writeHead(200, {
					'Content-Type': 'application/octet-stream',
					'Content-Length': data.length,
				});
				res.end(data);
			}
			else {
				res.writeHead(404, { 'Content-Type': 'text/html' });
				res.end('<h1>404 Not Found</h1>');
			}
		}
	}
	else if (req.method === 'PUT') {
		const fd = fs.openSync(path.basename(req.url), 'w');
		req.on('data', (chunk) => {
			fs.writeSync(fd, chunk);
		}); 
		req.on('end', () => {
			fs.closeSync(fd);
			res.writeHead(200, { 'Content-Type': 'text/html' });
			res.end('<h1>200 OK</h1>');
		}); 
	}
	else {
		res.writeHead(400, { 'Content-Type': 'text/html' });
		res.end('<h1>400 Invalid Method</h1>');
	}
});
server.on('clientError', (err, socket) => {
  socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

const port = process.env.PORT || 8080;
server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
