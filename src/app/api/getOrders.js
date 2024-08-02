var axios = require("axios").default;

var options = {
    method: 'GET',
    url: 'http://api.anymarket.com.br/v2/orders?gumgaToken=259083396L259061580E1797178320333C170386632033300O1.I',
    headers: { 'Content-Type': 'application/json', gumgaToken: '259083396L259061580E1797178320333C170386632033300O1.I' }
};

axios.request(options).then(function (response) {
    console.log(response.data);
}).catch(function (error) {
    console.error(error);
});
