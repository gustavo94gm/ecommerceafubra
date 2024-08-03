const http = require("https");

const options = {
	"method": "get",
	"hostname": "apiexamples.vtexcommercestable.com.br",
	"port": null,
	"path": "/api/oms/pvt/orders",
	"headers": {
		"Accept": "application/json",
		"Content-Type": "application/json",
		"X-VTEX-API-AppKey": process.env.VTEX_API_APPKEY,
		"X-VTEX-API-AppToken": process.env.VTEX_API_APPTOKEN
	}
};

const req = http.request(options, function (res) {
	const chunks = [];

	res.on("data", function (chunk) {
		chunks.push(chunk);
	});

	res.on("end", function () {
		const body = Buffer.concat(chunks);
		console.log(body.toString());
	});
});

req.end();