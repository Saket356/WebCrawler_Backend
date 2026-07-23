export const crawlWebsite = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Crawler endpoint working",
  });
};